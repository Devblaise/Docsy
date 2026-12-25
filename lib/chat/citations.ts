// Shared by the server, which saves answers, and the browser, which shows them
// as they're written: both must number the citations the same way.

/** [3], [3, 7] or 【3】, with the spaces before it. */
const CITATION = /[ \t]*[[【]\s*(\d+(?:\s*[,;]\s*\d+)*)\s*[\]】](?!\()/g
/** The start of one, while the rest is still on its way. */
const UNFINISHED = /[ \t]*[[【][\d\s,;]*$/

/**
 * The model cites passages by their number in the prompt. Numbers them from 1
 * in the order they're cited, and drops numbers that don't exist. `cited[0]`
 * is the passage number behind [1].
 */
export function renumberCitations(text: string, passageCount: number) {
  const cited: number[] = []
  const renumbered = text
    .replace(UNFINISHED, "")
    .replace(CITATION, (_, list: string) => {
      const numbers = new Set(list.split(/[,;]/).map(Number))
      return [...numbers]
        .filter((number) => number >= 1 && number <= passageCount)
        .map((number) => {
          if (!cited.includes(number)) cited.push(number)
          return `[${cited.indexOf(number) + 1}]`
        })
        .join("")
    })
  return { text: renumbered, cited }
}
