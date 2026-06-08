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
import { createTask, updateTask } from "@/lib/actions/tasks";
import { TaskStatus, TaskPriority } from "@prisma/client";

interface Project {
  id: string;
  projectNumber: string;
  name: string;
}

interface User {
  id: string;
  name: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  project: { id: string };
  assignedUser: { id: string } | null;
}

interface TaskFormDialogProps {
  projects: Project[];
  users: User[];
  task?: Task;
  defaultProjectId?: string;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "WAITING_FOR_INFO", label: "Waiting — info" },
  { value: "WAITING_FOR_CLIENT", label: "Waiting — client" },
  { value: "WAITING_FOR_OTHER_DISCIPLINE", label: "Waiting — discipline" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "APPROVED_CLOSED", label: "Approved / closed" },
  { value: "REJECTED", label: "Rejected" },
  { value: "NO_ACTION", label: "No action" },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

function toDateInput(d: Date | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function TaskFormDialog({
  projects,
  users,
  task,
  defaultProjectId,
}: TaskFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = !!task;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      if (isEdit) {
        await updateTask(task.id, formData);
      } else {
        await createTask(formData);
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
            aria-label="Edit task"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm">
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit task" : "New task"}</DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="t-project">Project *</Label>
            <select
              id="t-project"
              name="projectId"
              required
              defaultValue={task?.project.id ?? defaultProjectId ?? ""}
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
            <Label htmlFor="t-title">Title *</Label>
            <Input
              id="t-title"
              name="title"
              required
              defaultValue={task?.title}
              placeholder="Short, actionable description"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="t-description">Description</Label>
            <Textarea
              id="t-description"
              name="description"
              defaultValue={task?.description ?? ""}
              placeholder="Additional context…"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="t-status">Status</Label>
              <select
                id="t-status"
                name="status"
                defaultValue={task?.status ?? "OPEN"}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-priority">Priority</Label>
              <select
                id="t-priority"
                name="priority"
                defaultValue={task?.priority ?? "NORMAL"}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {PRIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="t-assigned">Assigned to</Label>
              <select
                id="t-assigned"
                name="assignedUserId"
                defaultValue={task?.assignedUser?.id ?? ""}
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
            <div className="grid gap-1.5">
              <Label htmlFor="t-due">Due date</Label>
              <Input
                id="t-due"
                name="dueDate"
                type="date"
                defaultValue={toDateInput(task?.dueDate)}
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
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
