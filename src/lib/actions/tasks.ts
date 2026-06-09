"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAuthUserId } from "@/lib/dev-user";
import { TaskStatus, TaskPriority } from "@prisma/client";

const TaskSchema = z.object({
  projectId: z.string().min(1, "Project is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.nativeEnum(TaskStatus),
  priority: z.nativeEnum(TaskPriority),
  assignedUserId: z.string().optional(),
  dueDate: z.string().optional(),
});

function parseDate(val: string | undefined): Date | null {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

export async function createTask(formData: FormData) {
  const createdByUserId = await getAuthUserId();

  const raw = {
    projectId: formData.get("projectId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    status: formData.get("status") ?? TaskStatus.OPEN,
    priority: formData.get("priority") ?? TaskPriority.NORMAL,
    assignedUserId: formData.get("assignedUserId") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  };

  const data = TaskSchema.parse(raw);

  await prisma.task.create({
    data: {
      projectId: data.projectId,
      title: data.title,
      description: data.description ?? null,
      status: data.status,
      priority: data.priority,
      assignedUserId: data.assignedUserId ?? null,
      createdByUserId,
      dueDate: parseDate(data.dueDate),
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${data.projectId}`);
}

export async function updateTask(id: string, formData: FormData) {
  const raw = {
    projectId: formData.get("projectId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    status: formData.get("status") ?? TaskStatus.OPEN,
    priority: formData.get("priority") ?? TaskPriority.NORMAL,
    assignedUserId: formData.get("assignedUserId") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  };

  const data = TaskSchema.parse(raw);

  const closedStatuses: TaskStatus[] = [
    TaskStatus.APPROVED_CLOSED,
    TaskStatus.NO_ACTION,
    TaskStatus.REJECTED,
  ];

  await prisma.task.update({
    where: { id },
    data: {
      projectId: data.projectId,
      title: data.title,
      description: data.description ?? null,
      status: data.status,
      priority: data.priority,
      assignedUserId: data.assignedUserId ?? null,
      dueDate: parseDate(data.dueDate),
      closedAt: closedStatuses.includes(data.status) ? new Date() : null,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${data.projectId}`);
}

export async function deleteTask(id: string) {
  const task = await prisma.task.findUnique({ where: { id }, select: { projectId: true } });
  await prisma.task.delete({ where: { id } });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (task) revalidatePath(`/projects/${task.projectId}`);
}
