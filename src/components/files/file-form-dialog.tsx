"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createFile, updateFile } from "@/lib/actions/files";
import { FileType, FileStatus, Visibility } from "@prisma/client";

interface Project {
  id: string;
  projectNumber: string;
  name: string;
}

interface FileRecord {
  id: string;
  name: string;
  description: string | null;
  fileType: FileType;
  status: FileStatus;
  visibility: Visibility;
  driveViewUrl: string | null;
  project: { id: string };
}

interface FileFormDialogProps {
  projects: Project[];
  file?: FileRecord;
}

const FILE_TYPE_OPTIONS: { value: FileType; label: string }[] = [
  { value: "PDF", label: "PDF" },
  { value: "IFC", label: "IFC" },
  { value: "DWG", label: "DWG" },
  { value: "RVT", label: "RVT" },
  { value: "XLSX", label: "XLSX" },
  { value: "DOCX", label: "DOCX" },
  { value: "JPG", label: "JPG" },
  { value: "PNG", label: "PNG" },
  { value: "BCF", label: "BCF" },
  { value: "ZIP", label: "ZIP" },
  { value: "OTHER", label: "Other" },
];

const STATUS_OPTIONS: { value: FileStatus; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ARCHIVED", label: "Archived" },
];

const VISIBILITY_OPTIONS: { value: Visibility; label: string }[] = [
  { value: "INTERNAL", label: "Internal" },
  { value: "PROJECT_TEAM", label: "Project team" },
  { value: "ASSIGNED_USERS", label: "Assigned users" },
  { value: "CLIENT_VISIBLE", label: "Client visible" },
  { value: "PUBLIC_LINK", label: "Public link" },
];

export function FileFormDialog({ projects, file }: FileFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = !!file;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      if (isEdit) {
        await updateFile(file.id, formData);
      } else {
        await createFile(formData);
        formRef.current?.reset();
      }
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground"
            aria-label="Edit file"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Add File
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit file" : "Add file"}</DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="f-project">Project *</Label>
            <select
              id="f-project"
              name="projectId"
              required
              defaultValue={file?.project.id ?? ""}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">— select project —</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectNumber} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="f-name">File name *</Label>
            <Input
              id="f-name"
              name="name"
              required
              defaultValue={file?.name}
              placeholder="ARK-001 Floor plan"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="f-description">Description</Label>
            <Textarea
              id="f-description"
              name="description"
              defaultValue={file?.description ?? ""}
              placeholder="Brief description…"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="f-type">File type *</Label>
              <select
                id="f-type"
                name="fileType"
                defaultValue={file?.fileType ?? "OTHER"}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {FILE_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-status">Status</Label>
              <select
                id="f-status"
                name="status"
                defaultValue={file?.status ?? "DRAFT"}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="f-visibility">Visibility</Label>
            <select
              id="f-visibility"
              name="visibility"
              defaultValue={file?.visibility ?? "INTERNAL"}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {VISIBILITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="f-view-url">Google Drive view URL</Label>
            <Input
              id="f-view-url"
              name="driveViewUrl"
              type="url"
              defaultValue={file?.driveViewUrl ?? ""}
              placeholder="https://drive.google.com/…"
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add file"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
