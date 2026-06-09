import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Building2,
  MapPin,
  User,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getProjectById } from "@/lib/db/projects";
import { getSelectableUsers } from "@/lib/dev-user";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { FileFormDialog } from "@/components/files/file-form-dialog";
import { DecisionFormDialog } from "@/components/decisions/decision-form-dialog";
import { DeleteConfirmDialog } from "@/components/common/delete-confirm-dialog";
import { deleteTask } from "@/lib/actions/tasks";
import { deleteFile } from "@/lib/actions/files";
import { deleteDecision } from "@/lib/actions/decisions";
import {
  ProjectStatus,
  TaskStatus,
  TaskPriority,
  FileType,
  FileStatus,
  DecisionStatus,
} from "@prisma/client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);
  return { title: project ? project.name : "Project not found" };
}

// ── label/variant maps ───────────────────────────────────────────────────────

const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  IN_REVIEW: "In review",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};
const PROJECT_STATUS_VARIANT: Record<
  ProjectStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  DRAFT: "outline",
  ACTIVE: "success",
  IN_REVIEW: "warning",
  COMPLETED: "info",
  ARCHIVED: "outline",
};

const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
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
const TASK_STATUS_VARIANT: Record<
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
const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  CRITICAL: "Critical",
};

const FILE_TYPE_LABEL: Record<FileType, string> = {
  PDF: "PDF",
  IFC: "IFC",
  DWG: "DWG",
  RVT: "RVT",
  XLSX: "XLSX",
  DOCX: "DOCX",
  JPG: "JPG",
  PNG: "PNG",
  WEBP: "WEBP",
  BCF: "BCF",
  ZIP: "ZIP",
  OTHER: "Other",
};
const FILE_STATUS_LABEL: Record<FileStatus, string> = {
  DRAFT: "Draft",
  IN_REVIEW: "In review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  ARCHIVED: "Archived",
};
const FILE_STATUS_VARIANT: Record<
  FileStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  DRAFT: "outline",
  IN_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "default",
  ARCHIVED: "outline",
};

const DECISION_STATUS_LABEL: Record<DecisionStatus, string> = {
  OPEN: "Open",
  DECIDED: "Decided",
  CANCELLED: "Cancelled",
};
const DECISION_STATUS_VARIANT: Record<
  DecisionStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  OPEN: "warning",
  DECIDED: "success",
  CANCELLED: "outline",
};

const CLOSED_TASKS: TaskStatus[] = [
  TaskStatus.APPROVED_CLOSED,
  TaskStatus.NO_ACTION,
  TaskStatus.REJECTED,
];

// ── helpers ───────────────────────────────────────────────────────────────────

function fmt(d: Date | string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ── page ──────────────────────────────────────────────────────────────────────

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params;

  const [project, users] = await Promise.all([
    getProjectById(id),
    getSelectableUsers(),
  ]);

  if (!project) notFound();

  const now = new Date();

  // Stub project shape for ProjectFormDialog (needs same fields as ProjectListItem)
  const projectForDialog = {
    id: project.id,
    projectNumber: project.projectNumber,
    name: project.name,
    clientName: project.clientName,
    location: project.location,
    buildingType: project.buildingType,
    status: project.status,
    responsibleUser: project.responsibleUser
      ? { id: project.responsibleUser.id, name: project.responsibleUser.name }
      : null,
    startDate: project.startDate,
    targetDate: project.targetDate,
  };

  // Stub for FileFormDialog — a minimal "project" list item
  const projectAsList = [
    {
      id: project.id,
      projectNumber: project.projectNumber,
      name: project.name,
    },
  ];

  return (
    <>
      <Topbar
        title={project.name}
        actions={
          <div className="flex items-center gap-2">
            <ProjectFormDialog users={users} project={projectForDialog} />
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Back */}
        <div>
          <Button variant="ghost" size="sm" asChild className="-ml-2">
            <Link href="/projects">
              <ArrowLeft className="h-4 w-4" />
              All projects
            </Link>
          </Button>
        </div>

        {/* Project header card */}
        <div className="rounded-lg border bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-muted-foreground">
                  {project.projectNumber}
                </span>
                <Badge variant={PROJECT_STATUS_VARIANT[project.status]}>
                  {PROJECT_STATUS_LABEL[project.status]}
                </Badge>
              </div>
              <h1 className="mt-1 text-2xl font-semibold">{project.name}</h1>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 text-sm">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Client</dt>
                <dd className="font-medium">{project.clientName}</dd>
              </div>
            </div>
            {project.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd>{project.location}</dd>
                </div>
              </div>
            )}
            {project.buildingType && (
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-xs text-muted-foreground">Type</dt>
                  <dd>{project.buildingType}</dd>
                </div>
              </div>
            )}
            {project.responsibleUser && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-xs text-muted-foreground">PM</dt>
                  <dd>{project.responsibleUser.name}</dd>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Start</dt>
                <dd>{fmt(project.startDate)}</dd>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <dt className="text-xs text-muted-foreground">Target</dt>
                <dd>{fmt(project.targetDate)}</dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Disciplines */}
        {project.disciplines.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Disciplines
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.disciplines.map((pd) => (
                <div
                  key={pd.id}
                  className="flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-sm"
                >
                  <span className="font-mono text-xs text-muted-foreground">
                    {pd.discipline.code}
                  </span>
                  <span>{pd.discipline.name}</span>
                  {pd.designer && (
                    <span className="text-muted-foreground">
                      · {pd.designer.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tasks */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Tasks ({project.tasks.length})
            </h2>
            <TaskFormDialog
              projects={projectAsList}
              users={users}
              defaultProjectId={project.id}
            />
          </div>

          {project.tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tasks yet.</p>
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned to</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.tasks.map((t) => {
                    const isOverdue =
                      t.dueDate &&
                      new Date(t.dueDate) < now &&
                      !CLOSED_TASKS.includes(t.status);

                    return (
                      <TableRow key={t.id}>
                        <TableCell>
                          <Link
                            href={`/tasks/${t.id}`}
                            className="font-medium hover:underline"
                          >
                            {t.title}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant={TASK_STATUS_VARIANT[t.status]}>
                            {TASK_STATUS_LABEL[t.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {t.priority === TaskPriority.CRITICAL ? (
                            <span className="flex items-center gap-1 text-sm font-medium text-red-600">
                              <AlertTriangle className="h-3 w-3" />
                              {TASK_PRIORITY_LABEL[t.priority]}
                            </span>
                          ) : (
                            <span className="text-sm">
                              {TASK_PRIORITY_LABEL[t.priority]}
                            </span>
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
                                  ? "flex items-center gap-1 text-sm font-medium text-red-600"
                                  : "text-sm text-muted-foreground"
                              }
                            >
                              {isOverdue && (
                                <AlertTriangle className="h-3 w-3" />
                              )}
                              {fmt(t.dueDate)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end">
                            <DeleteConfirmDialog
                              title="Delete task"
                              description={`Delete "${t.title}"?`}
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
        </section>

        {/* Files */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Files ({project.files.length})
            </h2>
            <FileFormDialog projects={projectAsList} />
          </div>

          {project.files.length === 0 ? (
            <p className="text-sm text-muted-foreground">No files yet.</p>
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.files.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell>
                        <Link
                          href={`/files/${f.id}`}
                          className="font-medium hover:underline"
                        >
                          {f.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {FILE_TYPE_LABEL[f.fileType]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={FILE_STATUS_VARIANT[f.status]}>
                          {FILE_STATUS_LABEL[f.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {fmt(f.updatedAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end">
                          <DeleteConfirmDialog
                            title="Delete file"
                            description={`Delete "${f.name}"?`}
                            onDelete={async () => {
                              "use server";
                              await deleteFile(f.id);
                            }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        {/* Decisions */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Decisions ({project.decisions.length})
            </h2>
            <DecisionFormDialog projects={projectAsList} />
          </div>

          {project.decisions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No decisions yet.</p>
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.decisions.map((d) => {
                    const isOverdue =
                      d.dueDate &&
                      new Date(d.dueDate) < now &&
                      d.status === DecisionStatus.OPEN;

                    return (
                      <TableRow key={d.id}>
                        <TableCell className="font-medium">{d.title}</TableCell>
                        <TableCell>
                          <Badge
                            variant={DECISION_STATUS_VARIANT[d.status]}
                          >
                            {DECISION_STATUS_LABEL[d.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {d.dueDate ? (
                            <span
                              className={
                                isOverdue
                                  ? "flex items-center gap-1 text-sm font-medium text-red-600"
                                  : "text-sm text-muted-foreground"
                              }
                            >
                              {isOverdue && (
                                <Clock className="h-3 w-3 shrink-0" />
                              )}
                              {fmt(d.dueDate)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end">
                            <DeleteConfirmDialog
                              title="Delete decision"
                              description={`Delete "${d.title}"?`}
                              onDelete={async () => {
                                "use server";
                                await deleteDecision(d.id);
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
        </section>
      </div>
    </>
  );
}
