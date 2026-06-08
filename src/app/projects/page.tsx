import type { Metadata } from "next";
import Link from "next/link";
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
import { getProjects } from "@/lib/db/projects";
import { getSelectableUsers } from "@/lib/dev-user";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { DeleteConfirmDialog } from "@/components/common/delete-confirm-dialog";
import { deleteProject } from "@/lib/actions/projects";
import { ProjectStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Projects" };
export const revalidate = 30;

const STATUS_LABEL: Record<ProjectStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  IN_REVIEW: "In review",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

const STATUS_VARIANT: Record<
  ProjectStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  DRAFT: "outline",
  ACTIVE: "success",
  IN_REVIEW: "warning",
  COMPLETED: "info",
  ARCHIVED: "outline",
};

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>;
}

export default async function ProjectsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const search = params.q ?? "";
  const statusFilter = params.status as ProjectStatus | undefined;

  const [projects, users] = await Promise.all([
    getProjects({
      search: search || undefined,
      status: statusFilter || undefined,
    }),
    getSelectableUsers(),
  ]);

  return (
    <>
      <Topbar
        title="Projects"
        actions={<ProjectFormDialog users={users} />}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b px-6 py-3">
          <SearchFilterBar
            searchPlaceholder="Search projects…"
            filters={[
              {
                key: "status",
                label: "Status",
                options: Object.entries(STATUS_LABEL).map(([v, l]) => ({
                  value: v,
                  label: l,
                })),
              },
            ]}
          />
          <span className="text-xs text-muted-foreground">
            {projects.length} project{projects.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto p-6">
          {projects.length === 0 ? (
            <EmptyState
              title="No projects found"
              description={
                search || statusFilter
                  ? "Try adjusting your search or filter."
                  : "Projects will appear here once created."
              }
            />
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Number</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>PM</TableHead>
                    <TableHead className="text-right">Tasks</TableHead>
                    <TableHead className="text-right">Files</TableHead>
                    <TableHead>Target date</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {p.projectNumber}
                      </TableCell>
                      <TableCell className="font-medium">
                        <Link href={`/projects/${p.id}`} className="hover:underline">
                          {p.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.clientName}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.location ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_VARIANT[p.status]}>
                          {STATUS_LABEL[p.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {p.responsibleUser?.name ?? (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {p._count.tasks}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {p._count.files}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.targetDate
                          ? new Date(p.targetDate).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <ProjectFormDialog users={users} project={p} />
                          <DeleteConfirmDialog
                            title="Delete project"
                            description={`Delete "${p.name}"? This cannot be undone.`}
                            onDelete={async () => {
                              "use server";
                              await deleteProject(p.id);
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
        </div>
      </div>
    </>
  );
}
