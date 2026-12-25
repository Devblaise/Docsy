import "server-only"

import { getOrganizationPlan } from "@/lib/billing/plan"
import { db } from "@/lib/db"
import type { Prisma } from "@/lib/generated/prisma/client"

// Enforces the limits in config/pricing.ts. They belong to the organization.

/** "2026-12", in UTC. */
function currentMonth() {
  return new Date().toISOString().slice(0, 7)
}

/** "January 1": when the question count starts again. */
function nextMonthLabel() {
  const now = new Date()
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
}

/** Everyone's questions this month, including ones in deleted chats. */
export async function countQuestionsThisMonth(organizationId: string) {
  const usage = await db.questionUsage.findUnique({
    where: { organizationId_month: { organizationId, month: currentMonth() } },
    select: { count: true },
  })
  return usage?.count ?? 0
}

/**
 * Counts one question and saves it with `save`, or neither. The count is
 * raised and compared in one statement, so questions sent at the same moment
 * can't both take the last place.
 */
export async function saveQuestion<T>(
  organizationId: string,
  save: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<{ saved: T } | { error: string }> {
  const { plan } = await getOrganizationPlan(organizationId)
  const limit = plan.questionLimit

  return db.$transaction(async (tx) => {
    const counted = await tx.$executeRaw`
      INSERT INTO "question_usage" ("organizationId", "month", "count")
      VALUES (${organizationId}, ${currentMonth()}, 1)
      ON CONFLICT ("organizationId", "month")
      DO UPDATE SET "count" = "question_usage"."count" + 1
      WHERE ${limit}::int IS NULL OR "question_usage"."count" < ${limit}::int`
    if (counted === 0) return { error: questionLimitMessage(plan.name, limit) }
    return { saved: await save(tx) }
  })
}

function questionLimitMessage(planName: string, limit: number | null) {
  return `Your organization has used its ${limit} questions for this month on the ${planName} plan. The count starts again on ${nextMonthLabel()}.`
}

function documentLimitMessage(planName: string, limit: number | null) {
  return `The ${planName} plan includes ${limit} documents, and your library is full.`
}

function countStored(client: Prisma.TransactionClient, organizationId: string) {
  return client.document.count({
    where: { organizationId, status: { not: "uploading" } },
  })
}

/** Why another document can't be added, or null if it can. */
export async function checkDocumentLimit(organizationId: string) {
  const { plan } = await getOrganizationPlan(organizationId)
  if (plan.documentLimit === null) return null
  const count = await countStored(db, organizationId)
  return count >= plan.documentLimit
    ? documentLimitMessage(plan.name, plan.documentLimit)
    : null
}

/**
 * Adds an uploaded document to the library if there's still room: several can
 * finish at once. Returns why not, or null once it's added. The lock makes an
 * organization's uploads take turns between counting and adding.
 */
export async function addToLibrary(document: {
  id: string
  organizationId: string
}) {
  const { plan } = await getOrganizationPlan(document.organizationId)
  const limit = plan.documentLimit

  return db.$transaction(async (tx) => {
    if (limit !== null) {
      await tx.$queryRaw`
        SELECT "id" FROM "organization"
        WHERE "id" = ${document.organizationId} FOR NO KEY UPDATE`
      if ((await countStored(tx, document.organizationId)) >= limit) {
        return documentLimitMessage(plan.name, limit)
      }
    }
    await tx.document.updateMany({
      where: { id: document.id, status: "uploading" },
      data: { status: "queued" },
    })
    return null
  })
}

/** For the notice shown above the question box. Null while there are some left. */
export async function getQuestionNotice(organizationId: string) {
  const { plan } = await getOrganizationPlan(organizationId)
  if (plan.questionLimit === null) return null
  const count = await countQuestionsThisMonth(organizationId)
  return count >= plan.questionLimit
    ? questionLimitMessage(plan.name, plan.questionLimit)
    : null
}
