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
import { createDecision, updateDecision } from "@/lib/actions/decisions";
import { DecisionStatus } from "@prisma/client";

interface Project {
  id: string;
  projectNumber: string;
  name: string;
}

interface Decision {
  id: string;
  title: string;
  description: string | null;
  status: DecisionStatus;
  decisionText: string | null;
  dueDate: Date | null;
  project: { id: string };
}

interface DecisionFormDialogProps {
  projects: Project[];
  decision?: Decision;
}

const STATUS_OPTIONS: { value: DecisionStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "DECIDED", label: "Decided" },
  { value: "CANCELLED", label: "Cancelled" },
];

function toDateInput(d: Date | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function DecisionFormDialog({ projects, decision }: DecisionFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<DecisionStatus>(
    decision?.status ?? "OPEN",
  );
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = !!decision;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      if (isEdit) {
        await updateDecision(decision.id, formData);
      } else {
        await createDecision(formData);
        formRef.current?.reset();
        setStatus("OPEN");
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
            aria-label="Edit decision"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm">
            <Plus className="h-4 w-4" />
            New Decision
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit decision" : "New decision"}
          </DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="d-project">Project *</Label>
            <select
              id="d-project"
              name="projectId"
              required
              defaultValue={decision?.project.id ?? ""}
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
            <Label htmlFor="d-title">Title *</Label>
            <Input
              id="d-title"
              name="title"
              required
              defaultValue={decision?.title}
              placeholder="What needs to be decided?"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="d-description">Background / context</Label>
            <Textarea
              id="d-description"
              name="description"
              defaultValue={decision?.description ?? ""}
              placeholder="Describe the options and constraints…"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="d-status">Status</Label>
              <select
                id="d-status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as DecisionStatus)}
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
              <Label htmlFor="d-due">Due date</Label>
              <Input
                id="d-due"
                name="dueDate"
                type="date"
                defaultValue={toDateInput(decision?.dueDate)}
              />
            </div>
          </div>

          {/* Decision text — only relevant when status is DECIDED */}
          {status === "DECIDED" && (
            <div className="grid gap-1.5">
              <Label htmlFor="d-decision-text">Decision text</Label>
              <Textarea
                id="d-decision-text"
                name="decisionText"
                defaultValue={decision?.decisionText ?? ""}
                placeholder="Describe the decision that was made…"
                rows={3}
              />
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Create decision"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
