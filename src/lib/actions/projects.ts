"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ProjectStatus } from "@prisma/client";

// ─── Schemas ─────────────────────────────────────────────────────────────────

const ProjectSchema = z.object({
  projectNumber: z.string().min(1, "Project number is required"),
  name: z.string().min(1, "Name is required"),
  clientName: z.string().min(1, "Client name is required"),
  location: z.string().optional(),
  buildingType: z.string().optional(),
  status: z.nativeEnum(ProjectStatus),
  responsibleUserId: z.string().optional(),
  startDate: z.string().optional(),
  targetDate: z.string().optional(),
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseDate(val: string | undefined): Date | null {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export async function createProject(formData: FormData) {
  const raw = {
    projectNumber: formData.get("projectNumber"),
    name: formData.get("name"),
    clientName: formData.get("clientName"),
    location: formData.get("location") || undefined,
    buildingType: formData.get("buildingType") || undefined,
    status: formData.get("status") ?? ProjectStatus.DRAFT,
    responsibleUserId: formData.get("responsibleUserId") || undefined,
    startDate: formData.get("startDate") || undefined,
    targetDate: formData.get("targetDate") || undefined,
  };

  const data = ProjectSchema.parse(raw);

  await prisma.project.create({
    data: {
      projectNumber: data.projectNumber,
      name: data.name,
      clientName: data.clientName,
      location: data.location ?? null,
      buildingType: data.buildingType ?? null,
      status: data.status,
      responsibleUserId: data.responsibleUserId ?? null,
      startDate: parseDate(data.startDate),
      targetDate: parseDate(data.targetDate),
    },
  });

  revalidatePath("/projects");
  revalidatePath("/dashboard");
}

export async function updateProject(id: string, formData: FormData) {
  const raw = {
    projectNumber: formData.get("projectNumber"),
    name: formData.get("name"),
    clientName: formData.get("clientName"),
    location: formData.get("location") || undefined,
    buildingType: formData.get("buildingType") || undefined,
    status: formData.get("status") ?? ProjectStatus.DRAFT,
    responsibleUserId: formData.get("responsibleUserId") || undefined,
    startDate: formData.get("startDate") || undefined,
    targetDate: formData.get("targetDate") || undefined,
  };

  const data = ProjectSchema.parse(raw);

  await prisma.project.update({
    where: { id },
    data: {
      projectNumber: data.projectNumber,
      name: data.name,
      clientName: data.clientName,
      location: data.location ?? null,
      buildingType: data.buildingType ?? null,
      status: data.status,
      responsibleUserId: data.responsibleUserId ?? null,
      startDate: parseDate(data.startDate),
      targetDate: parseDate(data.targetDate),
    },
  });

  revalidatePath("/projects");
  revalidatePath("/dashboard");
}

export async function deleteProject(id: string) {
  await prisma.project.delete({ where: { id } });
  revalidatePath("/projects");
  revalidatePath("/dashboard");
}
