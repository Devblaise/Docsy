import "server-only"

import { PrismaPg } from "@prisma/adapter-pg"
import { attachDatabasePool } from "@vercel/functions"
import { Pool } from "pg"

import { PrismaClient } from "./generated/prisma/client"

/**
 * Prisma over node-postgres, as Neon recommends for Vercel Fluid compute.
 * DATABASE_URL is Neon's pooled connection (PgBouncer, "-pooler" host);
 * migrations use DATABASE_URL_UNPOOLED through prisma.config.ts.
 */
function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set")
  }

  const pool = new Pool({ connectionString })
  // On Vercel, closes idle connections before the function suspends so they
  // aren't leaked. Does nothing elsewhere (local dev, other hosts).
  attachDatabasePool(pool)

  return new PrismaClient({ adapter: new PrismaPg(pool) })
}

// Reuse one client (and pool) per process: across hot reloads in development,
// and across requests on a warm Vercel instance.
const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>
}

export const db = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db
}
