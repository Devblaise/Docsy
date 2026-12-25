import "server-only"

import { embeddingModel, embedQuery } from "@/lib/ai/embeddings"
import { db } from "@/lib/db"
import { Prisma } from "@/lib/generated/prisma/client"

export type Passage = {
  id: string
  documentId: string
  name: string
  extension: string
  /** Page, slide or sheet, from 1. Null for formats without them. */
  part: number | null
  content: string
}

export const MAX_QUERY_LENGTH = 300

/** How many passages each kind of search puts forward. */
const CANDIDATES = 40
/**
 * Cosine similarity below which a passage isn't about the query. Specific to
 * the embedding model: in tests, related text scored 0.27 or more and
 * unrelated text 0.17 or less.
 */
const MIN_SIMILARITY = 0.2
/** Reciprocal rank fusion's usual constant: evens out the top few ranks. */
const RANK_OFFSET = 60

/** The organization's indexed documents, or only some of them. */
function inScope(organizationId: string, documentIds?: string[]) {
  return Prisma.sql`d."organizationId" = ${organizationId}
    AND d.status = 'indexed'
    AND d."embeddingModel" = ${embeddingModel}
    ${documentIds ? Prisma.sql`AND d.id = ANY(${documentIds}::text[])` : Prisma.empty}`
}

const passageColumns = Prisma.sql`c.id, c."documentId", c.part, c.content,
  d.name, d.extension`

/**
 * The best passages for a query, best first. Combines search by meaning with
 * search by words, which is better at names, codes and clause numbers.
 * Throws EmbeddingUnavailableError when the embedding service is down.
 */
export async function searchPassages(
  organizationId: string,
  query: string,
  {
    documentIds,
    limit,
    minSimilarity = MIN_SIMILARITY,
  }: { documentIds?: string[]; limit: number; minSimilarity?: number }
): Promise<Passage[]> {
  const vector = JSON.stringify(await embedQuery(query))
  const scope = inScope(organizationId, documentIds)

  const [byMeaning, byWords] = await Promise.all([
    db.$queryRaw<(Passage & { similarity: number })[]>`
      SELECT ${passageColumns},
        1 - (c.embedding <=> ${vector}::vector) AS similarity
      FROM document_chunk c
      JOIN document d ON d.id = c."documentId"
      WHERE ${scope}
      ORDER BY c.embedding <=> ${vector}::vector
      LIMIT ${CANDIDATES}`,
    // Any of the words will do: ranking puts passages with more of them first.
    // Must match the index in the add_chats migration.
    db.$queryRaw<Passage[]>`
      WITH q AS (
        SELECT replace(
          plainto_tsquery('english', ${query})::text, '&', '|'
        )::tsquery AS words
      )
      SELECT ${passageColumns}
      FROM q, document_chunk c
      JOIN document d ON d.id = c."documentId"
      WHERE ${scope} AND to_tsvector('english', c.content) @@ q.words
      ORDER BY ts_rank_cd(to_tsvector('english', c.content), q.words) DESC, c.id
      LIMIT ${CANDIDATES}`,
  ])

  const scores = new Map<string, { passage: Passage; score: number }>()
  for (const list of [
    byMeaning.filter((passage) => passage.similarity >= minSimilarity),
    byWords,
  ]) {
    list.forEach(({ id, documentId, name, extension, part, content }, rank) => {
      const score = (scores.get(id)?.score ?? 0) + 1 / (RANK_OFFSET + rank + 1)
      const passage = { id, documentId, name, extension, part, content }
      scores.set(id, { passage, score })
    })
  }
  return [...scores.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ passage }) => passage)
}

/**
 * Everything in the documents, in reading order, when it's `limit` passages or
 * fewer. Null when there's more, and it has to be searched instead.
 */
export async function getAllPassages(
  organizationId: string,
  documentIds: string[],
  limit: number
): Promise<Passage[] | null> {
  const passages = await db.$queryRaw<Passage[]>`
    SELECT ${passageColumns}
    FROM document_chunk c
    JOIN document d ON d.id = c."documentId"
    WHERE ${inScope(organizationId, documentIds)}
    ORDER BY d."createdAt", d.id, c.position
    LIMIT ${limit + 1}`
  return passages.length > limit ? null : passages
}
