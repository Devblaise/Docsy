export type SnippetPiece = { text: string; match: boolean }

const SNIPPET_CHARS = 280

const COMMON_WORDS = new Set(
  "the and for are was were with that this from what when where which who how does did can has have had not our your their its into about any all".split(
    " "
  )
)

/** "termination", "terminated" → "terminat": enough to find its other forms. */
function stem(word: string) {
  return word.length > 5
    ? word.replace(/(ations?|ions?|ings?|ed|es|e|s|ly)$/, "")
    : word.replace(/s$/, "")
}

/**
 * The part of a passage with the most of the query's words, split so those can
 * be highlighted. Passages found by meaning may have none: then it's the start.
 */
export function makeSnippet(content: string, query: string): SnippetPiece[] {
  const text = content.replace(/\s+/g, " ").trim()
  const words = (query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(
    (word) => (word.length > 2 || /\d/.test(word)) && !COMMON_WORDS.has(word)
  )
  const stems = [...new Set(words.map(stem))]
  const matches =
    stems.length > 0
      ? [
          ...text.matchAll(
            new RegExp(
              `(?<![\\p{L}\\p{N}])(${stems.join("|")})[\\p{L}\\p{N}]*`,
              "giu"
            )
          ),
        ]
      : []

  // The window, starting just before a match, that covers the most stems.
  let start = 0
  let best = 0
  for (const { index } of matches) {
    const covered = new Set(
      matches
        .filter((m) => m.index >= index && m.index < index + SNIPPET_CHARS - 40)
        .map((m) => m[1].toLowerCase())
    ).size
    if (covered > best) {
      best = covered
      start = index < 60 ? 0 : text.indexOf(" ", index - 60) + 1
    }
  }
  const limit = start + SNIPPET_CHARS
  const end =
    limit >= text.length ? text.length : text.lastIndexOf(" ", limit) || limit

  const pieces: SnippetPiece[] = []
  let at = start
  if (start > 0) pieces.push({ text: "…", match: false })
  for (const { 0: found, index } of matches) {
    if (index < at || index + found.length > end) continue
    pieces.push({ text: text.slice(at, index), match: false })
    pieces.push({ text: found, match: true })
    at = index + found.length
  }
  pieces.push({
    text: text.slice(at, end) + (end < text.length ? "…" : ""),
    match: false,
  })
  return pieces.filter((piece) => piece.text)
}
