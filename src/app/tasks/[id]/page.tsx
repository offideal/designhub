import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, MessageSquare } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTaskById } from "@/lib/db/tasks";
import { getProjects } from "@/lib/db/projects";
import { getSelectableUsers } from "@/lib/dev-user";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { DeleteConfirmDialog } from "@/components/common/delete-confirm-dialog";
import { deleteTask } from "@/lib/actions/tasks";
import { TaskStatus, TaskPriority } from "@prisma/client";
import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const task = await getTaskById(id);
  return { title: task ? task.title : "Task not found" };
}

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

const CLOSED: TaskStatus[] = [
  TaskStatus.APPROVED_CLOSED,
  TaskStatus.NO_ACTION,
  TaskStatus.REJECTED,
];

function fmt(d: Date | string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fmtTime(d: Date | string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function TaskDetailPage({ params }: PageProps) {
  const { id } = await params;

  const [task, projects, users] = await Promise.all([
    getTaskById(id),
    getProjects({ limit: 200 }),
    getSelectableUsers(),
  ]);

  if (!task) notFound();

  const now = new Date();
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < now &&
    !CLOSED.includes(task.status);

  // Shape for edit dialog
  const taskForDialog = {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    project: { id: task.project.id },
    assignedUser: task.assignedUser ? { id: task.assignedUser.id } : null,
  };

  async function handleDelete() {
    "use server";
    await deleteTask(id);
    redirect("/tasks");
  }

  return (
    <>
      <Topbar
        title={task.title}
        actions={
          <div className="flex items-center gap-2">
            <TaskFormDialog projects={projects} users={users} task={taskForDialog} />
            <DeleteConfirmDialog
              title="Delete task"
              description={`Delete "${task.title}"? This cannot be undone.`}
              onDelete={handleDelete}
            />
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-3xl">
        {/* Back */}
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/tasks">
            <ArrowLeft className="h-4 w-4" />
            All tasks
          </Link>
        </Button>

        {/* Task header card */}
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={STATUS_VARIANT[task.status]}>
              {STATUS_LABEL[task.status]}
            </Badge>
            {task.priority === TaskPriority.CRITICAL ? (
              <span className="flex items-center gap-1 text-sm font-medium text-red-600">
                <AlertTriangle className="h-3.5 w-3.5" />
                {PRIORITY_LABEL[task.priority]}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">
                Priority: {PRIORITY_LABEL[task.priority]}
              </span>
            )}
          </div>

          <h1 className="text-xl font-semibold">{task.title}</h1>

          {task.description && (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {task.description}
            </p>
          )}

          <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">Project</dt>
              <dd>
                <Link
                  href={`/projects/${task.project.id}`}
                  className="hover:underline"
                >
                  <span className="font-mono text-xs text-muted-foreground">
                    {task.project.projectNumber}
                  </span>{" "}
                  {task.project.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Assigned to</dt>
              <dd>{task.assignedUser?.name ?? <span className="text-muted-foreground">—</span>}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Due date</dt>
              <dd>
                {task.dueDate ? (
                  <span className={isOverdue ? "font-medium text-red-600" : ""}>
                    {isOverdue && <AlertTriangle className="inline mr-1 h-3 w-3" />}
                    {fmt(task.dueDate)}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Created by</dt>
              <dd>{task.createdBy.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Created</dt>
              <dd className="text-muted-foreground">{fmt(task.createdAt)}</dd>
            </div>
            {task.linkedFile && (
              <div>
                <dt className="text-xs text-muted-foreground">Linked file</dt>
                <dd>
                  <Link href={`/files/${task.linkedFile.id}`} className="hover:underline">
                    {task.linkedFile.name}
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Comments */}
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <MessageSquare className="h-4 w-4" />
            Comments ({task.comments.reduce((n, c) => n + 1 + c.replies.length, 0)})
          </h2>

          {task.comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          ) : (
            <div className="space-y-4">
              {task.comments.map((comment) => (
                <div key={comment.id} className="rounded-lg border bg-card p-4">
                  {/* Top-level comment */}
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-sm font-medium">{comment.author.name}</span>
                    <span className="text-xs text-muted-foreground">{fmtTime(comment.createdAt)}</span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{comment.text}</p>

                  {/* Replies */}
                  {comment.replies.length > 0 && (
                    <div className="mt-3 ml-4 space-y-3 border-l pl-4">
                      {comment.replies.map((reply) => (
                        <div key={reply.id}>
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-sm font-medium">{reply.author.name}</span>
                            <span className="text-xs text-muted-foreground">{fmtTime(reply.createdAt)}</span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{reply.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
