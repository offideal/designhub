/**
 * Prisma Client singleton.
 *
 * In development, Next.js hot-reload creates a new module context on every
 * file change which would exhaust the connection pool. We attach the client
 * to globalThis so it survives across reloads.
 *
 * In production a fresh instance is created once at startup.
 */

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
