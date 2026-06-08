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
import { createProject, updateProject } from "@/lib/actions/projects";
import { ProjectStatus } from "@prisma/client";

interface User {
  id: string;
  name: string;
}

interface Project {
  id: string;
  projectNumber: string;
  name: string;
  clientName: string;
  location: string | null;
  buildingType: string | null;
  status: ProjectStatus;
  responsibleUser: { id: string; name: string } | null;
  startDate: Date | null;
  targetDate: Date | null;
}

interface ProjectFormDialogProps {
  users: User[];
  project?: Project;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "ACTIVE", label: "Active" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

function toDateInput(d: Date | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function ProjectFormDialog({ users, project }: ProjectFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const isEdit = !!project;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      if (isEdit) {
        await updateProject(project.id, formData);
      } else {
        await createProject(formData);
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
            aria-label="Edit project"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit project" : "New project"}</DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="projectNumber">Project number *</Label>
              <Input
                id="projectNumber"
                name="projectNumber"
                required
                defaultValue={project?.projectNumber}
                placeholder="2024-002"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue={project?.status ?? "DRAFT"}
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
            <Label htmlFor="name">Project name *</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={project?.name}
              placeholder="Mäkikatu Office Building"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="clientName">Client *</Label>
            <Input
              id="clientName"
              name="clientName"
              required
              defaultValue={project?.clientName}
              placeholder="Kiinteistö Oy Esimerkki"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                defaultValue={project?.location ?? ""}
                placeholder="Helsinki, Finland"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="buildingType">Building type</Label>
              <Input
                id="buildingType"
                name="buildingType"
                defaultValue={project?.buildingType ?? ""}
                placeholder="Office"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="responsibleUserId">Project manager</Label>
            <select
              id="responsibleUserId"
              name="responsibleUserId"
              defaultValue={project?.responsibleUser?.id ?? ""}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">— unassigned —</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="startDate">Start date</Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                defaultValue={toDateInput(project?.startDate)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="targetDate">Target date</Label>
              <Input
                id="targetDate"
                name="targetDate"
                type="date"
                defaultValue={toDateInput(project?.targetDate)}
              />
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Create project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
