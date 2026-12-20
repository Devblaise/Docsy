import "dotenv/config"

import { defineConfig } from "prisma/config"

// The Prisma CLI (migrate, studio) needs Neon's direct connection: migrations
// over the pooled one (PgBouncer) can fail. The app uses the pooled URL in
// lib/db.ts. Falls back to "" so `prisma generate` (run on install, needs no
// database) works without any env set.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
})
