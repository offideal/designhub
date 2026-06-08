import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Decisions",
};

export default function DecisionsPage() {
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

      <div className="flex-1 overflow-y-auto p-6">
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            Decisions module
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Decision tracking with OPEN → DECIDED → CANCELLED workflow,
            linked to projects, tasks, and files will be implemented in Phase
            12.
          </p>
        </div>
      </div>
    </>
  );
}
