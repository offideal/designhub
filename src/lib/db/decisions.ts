import { prisma } from "@/lib/db";
import { DecisionStatus } from "@prisma/client";

export type DecisionListItem = Awaited<
  ReturnType<typeof getDecisions>
>[number];
export type DecisionDetail = NonNullable<
  Awaited<ReturnType<typeof getDecisionById>>
>;

export interface GetDecisionsOptions {
  projectId?: string;
  status?: DecisionStatus;
  limit?: number;
  offset?: number;
}

export async function getDecisions(options: GetDecisionsOptions = {}) {
  const { projectId, status, limit = 50, offset = 0 } = options;

  return prisma.decision.findMany({
    where: {
      ...(projectId ? { projectId } : {}),
      ...(status ? { status } : {}),
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    take: limit,
    skip: offset,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      decisionText: true,
      dueDate: true,
      resolvedAt: true,
      createdAt: true,
      project: { select: { id: true, projectNumber: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      resolvedBy: { select: { id: true, name: true } },
    },
  });
}

export async function getDecisionById(id: string) {
  return prisma.decision.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, projectNumber: true, name: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      resolvedBy: { select: { id: true, name: true } },
    },
  });
}
