import { prisma } from "@/lib/db";
import { ProjectStatus } from "@prisma/client";

export type ProjectListItem = Awaited<
  ReturnType<typeof getProjects>
>[number];

export type ProjectDetail = NonNullable<
  Awaited<ReturnType<typeof getProjectById>>
>;

export interface GetProjectsOptions {
  status?: ProjectStatus;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function getProjects(options: GetProjectsOptions = {}) {
  const { status, search, limit = 50, offset = 0 } = options;

  return prisma.project.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { projectNumber: { contains: search, mode: "insensitive" } },
              { clientName: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    take: limit,
    skip: offset,
    select: {
      id: true,
      projectNumber: true,
      name: true,
      clientName: true,
      location: true,
      buildingType: true,
      status: true,
      startDate: true,
      targetDate: true,
      updatedAt: true,
      responsibleUser: { select: { id: true, name: true } },
      _count: {
        select: {
          tasks: true,
          files: true,
          decisions: true,
        },
      },
    },
  });
}

export async function getProjectById(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      responsibleUser: { select: { id: true, name: true, email: true } },
      disciplines: {
        include: {
          discipline: true,
          designer: { select: { id: true, name: true } },
        },
        orderBy: { discipline: { sortOrder: "asc" } },
      },
      tasks: {
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          status: true,
          priority: true,
          dueDate: true,
          assignedUser: { select: { id: true, name: true } },
        },
      },
      files: {
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          name: true,
          fileType: true,
          status: true,
          updatedAt: true,
        },
      },
      decisions: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          status: true,
          dueDate: true,
        },
      },
    },
  });
}
