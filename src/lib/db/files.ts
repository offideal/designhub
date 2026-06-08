import { prisma } from "@/lib/db";
import { FileStatus, FileType } from "@prisma/client";

export type FileListItem = Awaited<ReturnType<typeof getFiles>>[number];
export type FileDetail = NonNullable<Awaited<ReturnType<typeof getFileById>>>;

export interface GetFilesOptions {
  projectId?: string;
  fileType?: FileType;
  status?: FileStatus;
  limit?: number;
  offset?: number;
}

export async function getFiles(options: GetFilesOptions = {}) {
  const { projectId, fileType, status, limit = 50, offset = 0 } = options;

  return prisma.file.findMany({
    where: {
      ...(projectId ? { projectId } : {}),
      ...(fileType ? { fileType } : {}),
      ...(status ? { status } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
    skip: offset,
    select: {
      id: true,
      name: true,
      description: true,
      fileType: true,
      status: true,
      driveViewUrl: true,
      visibility: true,
      updatedAt: true,
      project: { select: { id: true, projectNumber: true, name: true } },
      _count: { select: { versions: true, comments: true } },
    },
  });
}

export async function getFileById(id: string) {
  return prisma.file.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, projectNumber: true, name: true } },
      versions: {
        orderBy: { versionNumber: "desc" },
        select: {
          id: true,
          versionNumber: true,
          label: true,
          driveViewUrl: true,
          fileSize: true,
          notes: true,
          uploadedAt: true,
        },
      },
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { id: true, name: true } },
          replies: {
            orderBy: { createdAt: "asc" },
            include: {
              author: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
  });
}
