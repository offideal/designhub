import type { Metadata } from "next";
import { Plus, Clock } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";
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
import { getDecisions } from "@/lib/db/decisions";
import { DecisionStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Decisions" };
export const revalidate = 30;

const STATUS_LABEL: Record<DecisionStatus, string> = {
  OPEN: "Open",
  DECIDED: "Decided",
  CANCELLED: "Cancelled",
};

const STATUS_VARIANT: Record<
  DecisionStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  OPEN: "warning",
  DECIDED: "success",
  CANCELLED: "outline",
};

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>;
}

export default async function DecisionsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const statusFilter = params.status as DecisionStatus | undefined;

  const decisions = await getDecisions({
    status: statusFilter || undefined,
  });

  const now = new Date();

  return (
    <>
      <Topbar
        title="Decisions"
        actions={
          <Button size="sm" disabled>
            <Plus className="h-4 w-4" />
            New Decision
          </Button>
        }
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b px-6 py-3">
          <SearchFilterBar
            searchPlaceholder="Search decisions…"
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
            {decisions.length} decision{decisions.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto p-6">
          {decisions.length === 0 ? (
            <EmptyState
              title="No decisions found"
              description="Decisions that require resolution across projects will appear here."
            />
          ) : (
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created by</TableHead>
                    <TableHead>Due date</TableHead>
                    <TableHead>Resolved</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {decisions.map((d) => {
                    const isOverdue =
                      d.dueDate &&
                      new Date(d.dueDate) < now &&
                      d.status === DecisionStatus.OPEN;

                    return (
                      <TableRow key={d.id}>
                        <TableCell>
                          <span className="font-medium">{d.title}</span>
                          {d.description && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {d.description}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className="font-mono text-xs text-muted-foreground">
                            {d.project.projectNumber}
                          </span>{" "}
                          {d.project.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_VARIANT[d.status]}>
                            {STATUS_LABEL[d.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {d.createdBy.name}
                        </TableCell>
                        <TableCell>
                          {d.dueDate ? (
                            <span
                              className={
                                isOverdue
                                  ? "flex items-center gap-1 font-medium text-red-600"
                                  : "text-sm text-muted-foreground"
                              }
                            >
                              {isOverdue && (
                                <Clock className="h-3 w-3 shrink-0" />
                              )}
                              {new Date(d.dueDate).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {d.resolvedAt
                            ? new Date(d.resolvedAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : "—"}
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
