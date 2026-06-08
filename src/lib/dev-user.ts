/**
 * Returns the first PROJECT_MANAGER user as a stand-in for the authenticated
 * user until auth (next-auth) is implemented.
 *
 * TODO: replace every call site with `session.user.id` once auth is live.
 */

import { prisma } from "@/lib/db";

export async function getDevUserId(): Promise<string> {
  const user = await prisma.user.findFirstOrThrow({
    where: { role: "PROJECT_MANAGER", isActive: true },
    select: { id: true },
  });
  return user.id;
}

export async function getSelectableUsers() {
  return prisma.user.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true },
  });
}
