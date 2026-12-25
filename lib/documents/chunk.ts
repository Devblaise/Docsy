export type Chunk = {
  /** Page, slide or sheet, from 1. */
  part: number
  content: string
}

/** Roughly 450 tokens: a few paragraphs, precise enough to cite. */
const MAX_CHARS = 1800
/** Repeated between neighbours, so a sentence on the edge isn't lost. */
const OVERLAP_CHARS = 200

/** Where to cut: the last paragraph, line, sentence or word that fits. */
function cutPoint(text: string, start: number) {
  const limit = start + MAX_CHARS
  if (limit >= text.length) return text.length
  const earliest = start + MAX_CHARS / 2
  for (const separator of ["\n\n", "\n", ". ", " "]) {
    const at = text.lastIndexOf(separator, limit - separator.length)
    if (at > earliest) return at + separator.length
  }
  return limit
}

/** Splits text for search. A chunk never spans two parts, so it has one page. */
export function chunkParts(parts: string[]): Chunk[] {
  const chunks: Chunk[] = []
  parts.forEach((text, index) => {
    let start = 0
    while (start < text.length) {
      const end = cutPoint(text, start)
      const content = text.slice(start, end).trim().toWellFormed()
      if (content) chunks.push({ part: index + 1, content })
      if (end === text.length) break
      // Step back for the overlap, to the start of a word if there is one.
      const back = end - OVERLAP_CHARS
      const space = text.slice(back, end).search(/\s/)
      start = space === -1 ? end : back + space + 1
    }
  })
  return chunks
}
