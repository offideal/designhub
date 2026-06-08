import { prisma } from "@/lib/db";
import { TaskStatus, TaskPriority } from "@prisma/client";

export type TaskListItem = Awaited<ReturnType<typeof getTasks>>[number];
export type TaskDetail = NonNullable<Awaited<ReturnType<typeof getTaskById>>>;

export interface GetTasksOptions {
  projectId?: string;
  assignedUserId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  overdueOnly?: boolean;
  limit?: number;
  offset?: number;
}

export async function getTasks(options: GetTasksOptions = {}) {
  const {
    projectId,
    assignedUserId,
    status,
    priority,
    overdueOnly,
    limit = 50,
    offset = 0,
  } = options;

  const now = new Date();

  return prisma.task.findMany({
    where: {
      ...(projectId ? { projectId } : {}),
      ...(assignedUserId ? { assignedUserId } : {}),
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(overdueOnly
        ? {
            dueDate: { lt: now },
            status: {
              notIn: [
                TaskStatus.APPROVED_CLOSED,
                TaskStatus.NO_ACTION,
                TaskStatus.REJECTED,
              ],
            },
          }
        : {}),
    },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    take: limit,
    skip: offset,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      dueDate: true,
      createdAt: true,
      project: { select: { id: true, projectNumber: true, name: true } },
      assignedUser: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      _count: { select: { comments: true } },
    },
  });
}

export async function getTaskById(id: string) {
  return prisma.task.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, projectNumber: true, name: true } },
      assignedUser: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true } },
      linkedFile: { select: { id: true, name: true, fileType: true } },
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: "asc" },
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
