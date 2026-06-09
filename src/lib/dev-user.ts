/**
 * Session helpers.
 *
 * getAuthUserId() — returns the logged-in user's id from next-auth session.
 * getSelectableUsers() — all active users for form selects (unchanged).
 *
 * Previously this file contained getDevUserId() which returned a hard-coded
 * PROJECT_MANAGER. That placeholder is gone now that auth is live.
 */

import { auth } from "@/auth";
import { prisma } from "@/lib/db";

/** Throws if there is no active session (middleware should prevent this). */
export async function getAuthUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Not authenticated");
  }
  return session.user.id;
}

export async function getSelectableUsers() {
  return prisma.user.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true },
  });
}
