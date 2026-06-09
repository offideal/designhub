import type { Metadata } from "next";
import {
  FolderKanban,
  CheckSquare,
  FileText,
  Gavel,
  Clock,
  AlertTriangle,
  TrendingUp,
  Users,
} from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Badge } from "@/components/ui/badge";
import {
  getDashboardStats,
  getRecentProjects,
  getPendingDecisions,
} from "@/lib/db/dashboard";
import { ProjectStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Dashboard" };

// Revalidate every 60 s so the dashboard stays fresh without a full reload.
export const revalidate = 60;

// ─── Stat card ───────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
  variant?: "default" | "warning" | "success";
}

function StatCard({
  label,
  value,
  icon: Icon,
  description,
  variant = "default",
}: StatCardProps) {
  const colorMap = {
    warning: {
      text: "text-yellow-600",
      bg: "bg-yellow-50 text-yellow-600",
    },
    success: {
      text: "text-green-600",
      bg: "bg-green-50 text-green-600",
    },
    default: {
      text: "text-foreground",
      bg: "bg-muted text-muted-foreground",
    },
  };

  const colors = colorMap[variant];

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className={`mt-1 text-2xl font-semibold ${colors.text}`}>
            {value}
          </p>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <div className={`rounded-md p-2 ${colors.bg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

const statusVariant: Record<
  ProjectStatus,
  "default" | "success" | "warning" | "info" | "outline"
> = {
  ACTIVE: "success",
  IN_REVIEW: "warning",
  DRAFT: "outline",
  COMPLETED: "info",
  ARCHIVED: "outline",
};

const statusLabel: Record<ProjectStatus, string> = {
  ACTIVE: "Active",
  IN_REVIEW: "In review",
  DRAFT: "Draft",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const [stats, recentProjects, pendingDecisions] = await Promise.all([
    getDashboardStats(),
    getRecentProjects(5),
    getPendingDecisions(5),
  ]);

  return (
    <>
      <Topbar title="Dashboard" />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Row 1 */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Active Projects"
            value={stats.activeProjects}
            icon={FolderKanban}
          />
          <StatCard
            label="Open Tasks"
            value={stats.openTasks}
            icon={CheckSquare}
          />
          <StatCard
            label="Overdue Tasks"
            value={stats.overdueTasks}
            icon={AlertTriangle}
            variant={stats.overdueTasks > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Active Designers"
            value={stats.activeDesigners}
            icon={Users}
          />
        </div>

        {/* Row 2 */}
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Files Managed"
            value={stats.filesManaged}
            icon={FileText}
          />
          <StatCard
            label="Open Decisions"
            value={stats.openDecisions}
            icon={Gavel}
            variant={stats.openDecisions > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Due This Week"
            value={stats.tasksDueThisWeek}
            icon={Clock}
            variant={stats.tasksDueThisWeek > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Completed Projects"
            value={stats.completedProjects}
            icon={TrendingUp}
            variant="success"
          />
        </div>

        {/* Row 3 — recent projects + pending decisions */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Recent Projects */}
          <div className="rounded-lg border bg-card">
            <div className="border-b px-4 py-3">
              <p className="text-sm font-medium">Recent Projects</p>
            </div>
            {recentProjects.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                No active projects
              </p>
            ) : (
              <ul className="divide-y">
                {recentProjects.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.projectNumber} · {p.clientName}
                      </p>
                    </div>
                    <div className="ml-4 flex shrink-0 items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {p._count.tasks} tasks
                      </span>
                      <Badge variant={statusVariant[p.status]}>
                        {statusLabel[p.status]}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pending Decisions */}
          <div className="rounded-lg border bg-card">
            <div className="border-b px-4 py-3">
              <p className="text-sm font-medium">Pending Decisions</p>
            </div>
            {pendingDecisions.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                No open decisions
              </p>
            ) : (
              <ul className="divide-y">
                {pendingDecisions.map((d) => (
                  <li key={d.id} className="px-4 py-3">
                    <p className="truncate text-sm font-medium">{d.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.project.projectNumber} · {d.project.name}
                      {d.dueDate && (
                        <>
                          {" · Due "}
                          {new Date(d.dueDate).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
