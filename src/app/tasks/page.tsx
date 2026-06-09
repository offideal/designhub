import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchFilterBar } from "@/components/ui/search-filter-bar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getTasks } from "@/lib/db/tasks";
import { getProjects } from "@/lib/db/projects";
import { getSelectableUsers } from "@/lib/dev-user";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { DeleteConfirmDialog } from "@/components/common/delete-confirm-dialog";
import { deleteTask } from "@/lib/actions/tasks";
import { TaskStatus, TaskPriority } from "@prisma/client";

export const metadata: Metadata = { title: "Tasks" };
export const revalidate = 30;

const STATUS_LABEL: Record<TaskStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  WAITING_FOR_INFO: "Waiting — info",
  WAITING_FOR_CLIENT: "Waiting — client",
  WAITING_FOR_OTHER_DISCIPLINE: "Waiting — discipline",
  RESOLVED: "Resolved",
  IN_REVIEW: "In review",
  APPROVED_CLOSED: "Approved",
  REJECTED: "Rejected",
  NO_ACTION: "No action",
};

const STATUS_VARIANT: Record<
  TaskStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  OPEN: "default",
  IN_PROGRESS: "info",
  WAITING_FOR_INFO: "warning",
  WAITING_FOR_CLIENT: "warning",
  WAITING_FOR_OTHER_DISCIPLINE: "warning",
  RESOLVED: "success",
  IN_REVIEW: "info",
  APPROVED_CLOSED: "success",
  REJECTED: "outline",
  NO_ACTION: "outline",
};

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  CRITICAL: "Critical",
};

const PRIORITY_VARIANT: Record<
  TaskPriority,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  LOW: "outline",
  NORMAL: "default",
  HIGH: "warning",
  CRITICAL: "default",
};

const CLOSED: TaskStatus[] = [
  TaskStatus.APPROVED_CLOSED,
  TaskStatus.NO_ACTION,
  TaskStatus.REJECTED,
];

interface PageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    priority?: string;
    overdue?: string;
  }>;
}

export default async function TasksPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const statusFilter = params.status as TaskStatus | undefined;
  const priorityFilter = params.priority as TaskPriority | undefined;
  const overdueOnly = params.overdue === "1";

  const [tasks, projects, users] = await Promise.all([
    getTasks({
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      overdueOnly,
    }),
    getProjects({ limit: 200 }),
    getSelectableUsers(),
  ]);

  const now = new Date();

  return (
    <>
      <Topbar
        title="Tasks"
        actions={<TaskFormDialog projects={projects} users={users} />}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b px-6 py-3">
          <SearchFilterBar
            searchPlaceholder="Search tasks…"
            filters={[
              {
                key: "status",
                label: "Status",
                options: Object.entries(STATUS_LABEL).map(([v, l]) => ({
                  value: v,
                  label: l,
                })),
              },
              {
                key: "priority",
                label: "Priority",
                options: Object.entries(PRIORITY_LABEL).map(([v, l]) => ({
                  value: v,
                  label: l,
                })),
              },
              {
                key: "overdue",
                label: "Overdue",
                options: [{ value: "1", label: "Overdue only" }],
              },
            ]}
          />
          <span className="text-xs text-muted-foreground">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto p-6">
          {tasks.length === 0 ? (
            <EmptyState
              title="No tasks found"
              description="Try adjusting your filters, or create a new task."
            />
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned to</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead className="text-right">Comments</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((t) => {
                    const isOverdue =
                      t.dueDate &&
                      new Date(t.dueDate) < now &&
                      !CLOSED.includes(t.status);

                    return (
                      <TableRow key={t.id}>
                        <TableCell>
                          <Link href={`/tasks/${t.id}`} className="font-medium hover:underline">
                            {t.title}
                          </Link>
                          {t.description && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {t.description}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className="font-mono text-xs text-muted-foreground">
                            {t.project.projectNumber}
                          </span>{" "}
                          {t.project.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_VARIANT[t.status]}>
                            {STATUS_LABEL[t.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {t.priority === TaskPriority.CRITICAL ? (
                            <span className="flex items-center gap-1 text-sm font-medium text-red-600">
                              <AlertTriangle className="h-3 w-3" />
                              {PRIORITY_LABEL[t.priority]}
                            </span>
                          ) : (
                            <Badge variant={PRIORITY_VARIANT[t.priority]}>
                              {PRIORITY_LABEL[t.priority]}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          {t.assignedUser?.name ?? (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {t.dueDate ? (
                            <span
                              className={
                                isOverdue
                                  ? "font-medium text-red-600"
                                  : "text-sm text-muted-foreground"
                              }
                            >
                              {isOverdue && (
                                <AlertTriangle className="mr-1 inline h-3 w-3" />
                              )}
                              {new Date(t.dueDate).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          {t._count.comments}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <TaskFormDialog
                              projects={projects}
                              users={users}
                              task={t}
                            />
                            <DeleteConfirmDialog
                              title="Delete task"
                              description={`Delete "${t.title}"? This cannot be undone.`}
                              onDelete={async () => {
                                "use server";
                                await deleteTask(t.id);
                              }}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
