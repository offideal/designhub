"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAuthUserId } from "@/lib/dev-user";
import { DecisionStatus } from "@prisma/client";

const DecisionSchema = z.object({
  projectId: z.string().min(1, "Project is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.nativeEnum(DecisionStatus),
  decisionText: z.string().optional(),
  dueDate: z.string().optional(),
});

function parseDate(val: string | undefined): Date | null {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

export async function createDecision(formData: FormData) {
  const createdById = await getAuthUserId();

  const raw = {
    projectId: formData.get("projectId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    status: formData.get("status") ?? DecisionStatus.OPEN,
    decisionText: formData.get("decisionText") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  };

  const data = DecisionSchema.parse(raw);

  await prisma.decision.create({
    data: {
      projectId: data.projectId,
      title: data.title,
      description: data.description ?? null,
      status: data.status,
      decisionText: data.decisionText ?? null,
      createdById,
      dueDate: parseDate(data.dueDate),
      resolvedById:
        data.status === DecisionStatus.DECIDED ? createdById : null,
      resolvedAt:
        data.status === DecisionStatus.DECIDED ? new Date() : null,
    },
  });

  revalidatePath("/decisions");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${data.projectId}`);
}

export async function updateDecision(id: string, formData: FormData) {
  const userId = await getAuthUserId();

  const raw = {
    projectId: formData.get("projectId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    status: formData.get("status") ?? DecisionStatus.OPEN,
    decisionText: formData.get("decisionText") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  };

  const data = DecisionSchema.parse(raw);

  const existing = await prisma.decision.findUniqueOrThrow({
    where: { id },
    select: { resolvedAt: true, resolvedById: true, status: true },
  });

  const becomingDecided =
    data.status === DecisionStatus.DECIDED &&
    existing.status !== DecisionStatus.DECIDED;

  await prisma.decision.update({
    where: { id },
    data: {
      projectId: data.projectId,
      title: data.title,
      description: data.description ?? null,
      status: data.status,
      decisionText: data.decisionText ?? null,
      dueDate: parseDate(data.dueDate),
      resolvedById: becomingDecided ? userId : existing.resolvedById,
      resolvedAt: becomingDecided ? new Date() : existing.resolvedAt,
    },
  });

  revalidatePath("/decisions");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${data.projectId}`);
}

export async function deleteDecision(id: string) {
  const decision = await prisma.decision.findUnique({ where: { id }, select: { projectId: true } });
  await prisma.decision.delete({ where: { id } });
  revalidatePath("/decisions");
  revalidatePath("/dashboard");
  if (decision) revalidatePath(`/projects/${decision.projectId}`);
}
