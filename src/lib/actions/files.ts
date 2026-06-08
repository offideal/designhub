"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { FileType, FileStatus, Visibility } from "@prisma/client";

const FileSchema = z.object({
  projectId: z.string().min(1, "Project is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  fileType: z.nativeEnum(FileType),
  status: z.nativeEnum(FileStatus),
  visibility: z.nativeEnum(Visibility),
  driveViewUrl: z.string().url().optional().or(z.literal("")),
});

export async function createFile(formData: FormData) {
  const raw = {
    projectId: formData.get("projectId"),
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    fileType: formData.get("fileType") ?? FileType.OTHER,
    status: formData.get("status") ?? FileStatus.DRAFT,
    visibility: formData.get("visibility") ?? Visibility.INTERNAL,
    driveViewUrl: formData.get("driveViewUrl") || undefined,
  };

  const data = FileSchema.parse(raw);

  await prisma.file.create({
    data: {
      projectId: data.projectId,
      name: data.name,
      description: data.description ?? null,
      fileType: data.fileType,
      status: data.status,
      visibility: data.visibility,
      driveViewUrl: data.driveViewUrl || null,
    },
  });

  revalidatePath("/files");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${data.projectId}`);
}

export async function updateFile(id: string, formData: FormData) {
  const raw = {
    projectId: formData.get("projectId"),
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    fileType: formData.get("fileType") ?? FileType.OTHER,
    status: formData.get("status") ?? FileStatus.DRAFT,
    visibility: formData.get("visibility") ?? Visibility.INTERNAL,
    driveViewUrl: formData.get("driveViewUrl") || undefined,
  };

  const data = FileSchema.parse(raw);

  await prisma.file.update({
    where: { id },
    data: {
      projectId: data.projectId,
      name: data.name,
      description: data.description ?? null,
      fileType: data.fileType,
      status: data.status,
      visibility: data.visibility,
      driveViewUrl: data.driveViewUrl || null,
    },
  });

  revalidatePath("/files");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${data.projectId}`);
}

export async function deleteFile(id: string) {
  const file = await prisma.file.findUnique({ where: { id }, select: { projectId: true } });
  await prisma.file.delete({ where: { id } });
  revalidatePath("/files");
  revalidatePath("/dashboard");
  if (file) revalidatePath(`/projects/${file.projectId}`);
}
