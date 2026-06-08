import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Tasks",
};

export default function TasksPage() {
  return (
    <>
      <Topbar
        title="Tasks"
        actions={
          <Button size="sm" disabled>
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-sm font-medium text-foreground">Task management</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Task CRUD with status workflow, priorities, assignments, filters,
            and comments will be implemented in Phase 8.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Statuses: OPEN → IN_PROGRESS → WAITING_FOR_INFO →
            RESOLVED → IN_REVIEW → APPROVED_CLOSED
          </p>
        </div>
      </div>
    </>
  );
}
