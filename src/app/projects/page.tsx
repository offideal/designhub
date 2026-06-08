import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <>
      <Topbar
        title="Projects"
        actions={
          <Button size="sm" disabled>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            Project management
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Full project CRUD with status tracking, disciplines, and dashboard
            will be implemented in Phase 6.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Requires: Prisma schema (Phase 2), DB helpers (Phase 3),
            permissions (Phase 4)
          </p>
        </div>
      </div>
    </>
  );
}
