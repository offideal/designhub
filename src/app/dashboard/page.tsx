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

export const metadata: Metadata = {
  title: "Dashboard",
};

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
  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {label}
          </p>
          <p
            className={`mt-1 text-2xl font-semibold ${
              variant === "warning"
                ? "text-yellow-600"
                : variant === "success"
                  ? "text-green-600"
                  : "text-foreground"
            }`}
          >
            {value}
          </p>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <div
          className={`rounded-md p-2 ${
            variant === "warning"
              ? "bg-yellow-50 text-yellow-600"
              : variant === "success"
                ? "bg-green-50 text-green-600"
                : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function PlaceholderSection({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-dashed bg-card p-6">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <Topbar title="Dashboard" />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Summary stats - will be populated from DB in Phase 7 */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Active Projects"
            value="—"
            icon={FolderKanban}
            description="No data yet"
          />
          <StatCard
            label="Open Tasks"
            value="—"
            icon={CheckSquare}
            description="No data yet"
          />
          <StatCard
            label="Overdue Tasks"
            value="—"
            icon={AlertTriangle}
            variant="warning"
            description="No data yet"
          />
          <StatCard
            label="Active Designers"
            value="—"
            icon={Users}
            description="No data yet"
          />
        </div>

        {/* Second row */}
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Files Managed"
            value="—"
            icon={FileText}
            description="No data yet"
          />
          <StatCard
            label="Open Decisions"
            value="—"
            icon={Gavel}
            description="No data yet"
          />
          <StatCard
            label="Tasks Due This Week"
            value="—"
            icon={Clock}
            description="No data yet"
          />
          <StatCard
            label="Projects Completed"
            value="—"
            icon={TrendingUp}
            variant="success"
            description="No data yet"
          />
        </div>

        {/* Content sections - placeholders for later phases */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PlaceholderSection
            title="Recent Projects"
            description="Active and recently updated projects will appear here. Implemented in Phase 7."
          />
          <PlaceholderSection
            title="My Tasks"
            description="Tasks assigned to the current user, sorted by priority and due date. Implemented in Phase 8."
          />
          <PlaceholderSection
            title="Recent Activity"
            description="Audit log feed showing recent project activity. Implemented in Phase 5."
          />
          <PlaceholderSection
            title="Pending Decisions"
            description="Decisions awaiting resolution across all projects. Implemented in Phase 12."
          />
        </div>
      </div>
    </>
  );
}
