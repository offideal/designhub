import { prisma } from "@/lib/db";
import { ProjectStatus, TaskStatus, UserRole } from "@prisma/client";

export interface DashboardStats {
  activeProjects: number;
  openTasks: number;
  overdueTasks: number;
  activeDesigners: number;
  filesManaged: number;
  openDecisions: number;
  tasksDueThisWeek: number;
  completedProjects: number;
}

export interface RecentProject {
  id: string;
  projectNumber: string;
  name: string;
  clientName: string;
  status: ProjectStatus;
  updatedAt: Date;
  responsibleUser: { name: string } | null;
  _count: { tasks: number };
}

export interface PendingDecision {
  id: string;
  title: string;
  dueDate: Date | null;
  project: { projectNumber: string; name: string };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const closedStatuses: TaskStatus[] = [
    TaskStatus.APPROVED_CLOSED,
    TaskStatus.NO_ACTION,
    TaskStatus.REJECTED,
  ];

  const [
    activeProjects,
    openTasks,
    overdueTasks,
    activeDesigners,
    filesManaged,
    openDecisions,
    tasksDueThisWeek,
    completedProjects,
  ] = await Promise.all([
    prisma.project.count({
      where: { status: ProjectStatus.ACTIVE },
    }),
    prisma.task.count({
      where: { status: { notIn: closedStatuses } },
    }),
    prisma.task.count({
      where: {
        status: { notIn: closedStatuses },
        dueDate: { lt: now },
      },
    }),
    prisma.user.count({
      where: { role: UserRole.DESIGNER, isActive: true },
    }),
    prisma.file.count(),
    prisma.decision.count({
      where: { status: "OPEN" },
    }),
    prisma.task.count({
      where: {
        status: { notIn: closedStatuses },
        dueDate: { gte: now, lte: weekEnd },
      },
    }),
    prisma.project.count({
      where: { status: ProjectStatus.COMPLETED },
    }),
  ]);

  return {
    activeProjects,
    openTasks,
    overdueTasks,
    activeDesigners,
    filesManaged,
    openDecisions,
    tasksDueThisWeek,
    completedProjects,
  };
}

export async function getRecentProjects(limit = 5): Promise<RecentProject[]> {
  return prisma.project.findMany({
    where: {
      status: { in: [ProjectStatus.ACTIVE, ProjectStatus.IN_REVIEW] },
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
    select: {
      id: true,
      projectNumber: true,
      name: true,
      clientName: true,
      status: true,
      updatedAt: true,
      responsibleUser: { select: { name: true } },
      _count: { select: { tasks: true } },
    },
  });
}

export async function getPendingDecisions(
  limit = 5,
): Promise<PendingDecision[]> {
  return prisma.decision.findMany({
    where: { status: "OPEN" },
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
    take: limit,
    select: {
      id: true,
      title: true,
      dueDate: true,
      project: { select: { projectNumber: true, name: true } },
    },
  });
}
