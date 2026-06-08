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
import { getFiles } from "@/lib/db/files";
import { getProjects } from "@/lib/db/projects";
import { FileFormDialog } from "@/components/files/file-form-dialog";
import { DeleteConfirmDialog } from "@/components/common/delete-confirm-dialog";
import { deleteFile } from "@/lib/actions/files";
import { FileType, FileStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Files" };
export const revalidate = 30;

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

const FILE_TYPE_VARIANT: Record<
  FileType,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  PDF: "default",
  IFC: "info",
  DWG: "outline",
  RVT: "outline",
  XLSX: "success",
  DOCX: "outline",
  JPG: "outline",
  PNG: "outline",
  WEBP: "outline",
  BCF: "warning",
  ZIP: "outline",
  OTHER: "outline",
};

const STATUS_LABEL: Record<FileStatus, string> = {
  DRAFT: "Draft",
  IN_REVIEW: "In review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  ARCHIVED: "Archived",
};

const STATUS_VARIANT: Record<
  FileStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  DRAFT: "outline",
  IN_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "default",
  ARCHIVED: "outline",
};

interface PageProps {
  searchParams: Promise<{ q?: string; type?: string; status?: string }>;
}

export default async function FilesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const typeFilter = params.type as FileType | undefined;
  const statusFilter = params.status as FileStatus | undefined;

  const [files, projects] = await Promise.all([
    getFiles({
      fileType: typeFilter || undefined,
      status: statusFilter || undefined,
    }),
    getProjects({ limit: 200 }),
  ]);

  return (
    <>
      <Topbar
        title="Files"
        actions={<FileFormDialog projects={projects} />}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b px-6 py-3">
          <SearchFilterBar
            searchPlaceholder="Search files…"
            filters={[
              {
                key: "type",
                label: "Type",
                options: Object.entries(FILE_TYPE_LABEL).map(([v, l]) => ({
                  value: v,
                  label: l,
                })),
              },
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
            {files.length} file{files.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto p-6">
          {files.length === 0 ? (
            <EmptyState
              title="No files found"
              description="File metadata will appear here once files are added to projects."
            />
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Versions</TableHead>
                    <TableHead className="text-right">Comments</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead>Drive</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {files.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell>
                        <Link
                          href={`/files/${f.id}`}
                          className="font-medium hover:underline"
                        >
                          {f.name}
                        </Link>
                        {f.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                            {f.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        <Link
                          href={`/projects/${f.project.id}`}
                          className="hover:underline"
                        >
                          <span className="font-mono text-xs text-muted-foreground">
                            {f.project.projectNumber}
                          </span>{" "}
                          {f.project.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant={FILE_TYPE_VARIANT[f.fileType]}>
                          {FILE_TYPE_LABEL[f.fileType]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_VARIANT[f.status]}>
                          {STATUS_LABEL[f.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {f._count.versions}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {f._count.comments}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(f.updatedAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        {f.driveViewUrl ? (
                          <a
                            href={f.driveViewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary underline-offset-2 hover:underline"
                          >
                            Open ↗
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <FileFormDialog projects={projects} file={f} />
                          <DeleteConfirmDialog
                            title="Delete file"
                            description={`Delete "${f.name}"? This cannot be undone.`}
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
        </div>
      </div>
    </>
  );
}
