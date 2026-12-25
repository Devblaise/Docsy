import "server-only"

import { randomUUID } from "node:crypto"

import {
  embedDocuments,
  embeddingModel,
  EmbeddingUnavailableError,
} from "@/lib/ai/embeddings"
import { db } from "@/lib/db"
import { chunkParts, type Chunk } from "@/lib/documents/chunk"
import {
  extractDocument,
  UnreadableDocumentError,
} from "@/lib/documents/extract"
import { partUnit } from "@/lib/documents/file-types"
import { getStoredDocument } from "@/lib/storage"

// Runs after the response, inside the dashboard's functions: `maxDuration` in
// app/(dashboard)/dashboard/layout.tsx must stay above TIME_LIMIT_MS.

const MINUTE = 60_000
/** Leaves time to save before the function is stopped at 5 minutes. */
const TIME_LIMIT_MS = 4 * MINUTE
/** Still "indexing" after this: its function was stopped or crashed. */
const STALE_MS = 10 * MINUTE
/** Pause after the embedding service was unavailable. */
const RETRY_MS = 5 * MINUTE
const MAX_ATTEMPTS = 3
/** About 1,500 pages. More wouldn't finish within the time limit. */
const MAX_CHARS = 3_000_000
const INSERT_ROWS = 200

/** Replaces the document's chunks and marks it indexed, or does neither. */
async function saveChunks(
  document: { id: string; extension: string },
  partCount: number,
  chunks: Chunk[],
  vectors: number[][]
) {
  const hasParts = partUnit(document.extension) !== null

  await db.$transaction(
    async (tx) => {
      await tx.documentChunk.deleteMany({ where: { documentId: document.id } })
      for (let i = 0; i < chunks.length; i += INSERT_ROWS) {
        const rows = chunks.slice(i, i + INSERT_ROWS)
        await tx.$executeRaw`
          INSERT INTO document_chunk
            (id, "documentId", position, part, content, embedding)
          SELECT row.id, ${document.id}, row.position, row.part, row.content,
            row.embedding::vector
          FROM unnest(
            ${rows.map(() => randomUUID())}::text[],
            ${rows.map((_, n) => i + n)}::int[],
            ${rows.map((chunk) => (hasParts ? chunk.part : null))}::int[],
            ${rows.map((chunk) => chunk.content)}::text[],
            ${rows.map((_, n) => JSON.stringify(vectors[i + n]))}::text[]
          ) AS row (id, position, part, content, embedding)`
      }
      await tx.document.updateMany({
        where: { id: document.id },
        data: {
          status: "indexed",
          partCount: hasParts ? partCount : null,
          indexError: null,
          indexAttempts: 0,
          embeddingModel,
        },
      })
    },
    { timeout: MINUTE }
  )
}

/**
 * Makes one queued document searchable: file → text → chunks → vectors.
 * Never throws. Returns false when the embedding service is unavailable, in
 * which case the document goes back in the queue.
 */
export async function indexDocument(documentId: string): Promise<boolean> {
  const deadline = Date.now() + TIME_LIMIT_MS
  try {
    // Only one run gets to move it out of the queue.
    const { count } = await db.document.updateMany({
      where: { id: documentId, status: "queued" },
      data: {
        status: "indexing",
        indexError: null,
        indexAttempts: { increment: 1 },
      },
    })
    if (count === 0) return true
    const document = await db.document.findUnique({
      where: { id: documentId },
      select: { id: true, organizationId: true, extension: true },
    })
    if (!document) return true

    const { parts } = await extractDocument(
      await getStoredDocument(document),
      document.extension
    )
    if (parts.reduce((sum, part) => sum + part.length, 0) > MAX_CHARS) {
      throw new UnreadableDocumentError(
        "This document is too long to index. Split it into smaller files."
      )
    }
    const chunks = chunkParts(parts)
    const vectors = await embedDocuments(
      chunks.map((chunk) => chunk.content),
      deadline
    )
    await saveChunks(document, parts.length, chunks, vectors)
    return true
  } catch (error) {
    console.error(`[indexing] document ${documentId}`, error)
    const unavailable = error instanceof EmbeddingUnavailableError
    try {
      // updateMany: the document may have been deleted in the meantime.
      await db.document.updateMany({
        where: { id: documentId, status: "indexing" },
        data: unavailable
          ? {
              status: "queued",
              indexError: "The indexing service is busy. We'll try again.",
              indexAttempts: 0,
            }
          : {
              status: "failed",
              indexError:
                error instanceof UnreadableDocumentError
                  ? error.message
                  : "Something went wrong while indexing.",
            },
      })
    } catch (saveError) {
      // Left as "indexing": picked up again once it's stale.
      console.error(`[indexing] couldn't save the outcome`, saveError)
    }
    return !unavailable
  }
}

/**
 * Picks up what earlier runs left behind: documents waiting for the embedding
 * service, and ones whose function was stopped.
 */
export async function resumeOrganizationIndexing(organizationId: string) {
  const startedAt = Date.now()
  try {
    const stale = {
      organizationId,
      status: "indexing" as const,
      updatedAt: { lt: new Date(startedAt - STALE_MS) },
    }
    await db.document.updateMany({
      where: { ...stale, indexAttempts: { gte: MAX_ATTEMPTS } },
      data: {
        status: "failed",
        indexError: "Indexing this document keeps stopping partway.",
      },
    })
    await db.document.updateMany({ where: stale, data: { status: "queued" } })

    const waiting = await db.document.findMany({
      where: {
        organizationId,
        status: "queued",
        OR: [
          { indexError: null },
          { updatedAt: { lt: new Date(startedAt - RETRY_MS) } },
        ],
      },
      orderBy: { createdAt: "asc" },
      take: 20,
      select: { id: true },
    })
    for (const { id } of waiting) {
      // Each may take up to TIME_LIMIT_MS; only start what can finish.
      if (Date.now() - startedAt > MINUTE / 2) break
      if (!(await indexDocument(id))) {
        // The service is down: pause the rest too instead of trying each.
        await db.document.updateMany({
          where: { organizationId, status: "queued" },
          data: {
            indexError: "The indexing service is busy. We'll try again.",
          },
        })
        break
      }
    }
  } catch (error) {
    console.error("[indexing] couldn't resume", error)
  }
}
