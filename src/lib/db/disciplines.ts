import { prisma } from "@/lib/db";

export type DisciplineItem = Awaited<
  ReturnType<typeof getDisciplines>
>[number];

export async function getDisciplines(activeOnly = true) {
  return prisma.discipline.findMany({
    where: activeOnly ? { isActive: true } : {},
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      code: true,
      displayCode: true,
      name: true,
      nameFi: true,
      sortOrder: true,
      isActive: true,
    },
  });
}
