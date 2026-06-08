import type { Metadata } from "next";
import { Upload } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Files",
};

export default function FilesPage() {
  return (
    <>
      <Topbar
        title="Files"
        actions={
          <Button size="sm" disabled>
            <Upload className="h-4 w-4" />
            Add File
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            File metadata management
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            File metadata, version tracking, Google Drive links, and PDF viewer
            placeholder will be implemented in Phases 10–11.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Actual files are stored in Google Drive. This app manages metadata
            and access control only.
          </p>
        </div>
      </div>
    </>
  );
}
