import { PrismaClient } from "@prisma/client";
import { env } from "../config/env";

let prismaInstance: PrismaClient | null = null;

/**
 * Lazily initializes PrismaClient when DATABASE_URL is configured.
 * Allows local development and integration tests to run with zero database friction
 * while preserving full PostgreSQL persistence in connected environments.
 */
export function getPrismaClient(): PrismaClient | null {
  if (!env.databaseUrl) return null;
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
}

export async function checkDatabaseHealth(): Promise<{
  mode: "POSTGRES_PRISMA" | "IN_MEMORY_SEED";
  connected: boolean;
}> {
  const client = getPrismaClient();
  if (!client) {
    return { mode: "IN_MEMORY_SEED", connected: true };
  }
  try {
    await client.$queryRaw`SELECT 1`;
    return { mode: "POSTGRES_PRISMA", connected: true };
  } catch {
    return { mode: "POSTGRES_PRISMA", connected: false };
  }
}
