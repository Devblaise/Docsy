import "server-only"

import type { OfficeContentNode, SupportedFileType } from "officeparser"

import { documentTypes, partUnit } from "@/lib/documents/file-types"

/** The file itself is the problem. The message is shown to the user. */
export class UnreadableDocumentError extends Error {}

export type ExtractedDocument = {
  /** Text per page, slide or sheet; a single entry for other formats. */
  parts: string[]
}

const damaged =
  "This file can't be read. It may be damaged or password-protected."

async function extractPdf(bytes: Uint8Array) {
  const { extractText, getDocumentProxy } = await import("unpdf")
  const pdf = await getDocumentProxy(bytes)
  try {
    return (await extractText(pdf, { mergePages: false })).text
  } finally {
    await pdf.loadingTask.destroy()
  }
}

/** Table rows on one line, everything else on its own. */
function nodeText(node: OfficeContentNode): string {
  if (node.type === "row") {
    return (node.children ?? []).map(nodeText).join(" | ")
  }
  if (node.text) return node.text
  return (node.children ?? []).map(nodeText).filter(Boolean).join("\n")
}

async function extractOffice(bytes: Uint8Array, extension: string) {
  const { parseOffice } = await import("officeparser")
  const { content } = await parseOffice(Buffer.from(bytes), {
    fileType: extension as SupportedFileType,
    // Zip bombs: the library's defaults allow more than a function's memory.
    decompressionLimits: { maxUncompressedBytes: 300 * 1024 * 1024 },
  })
  const unit = partUnit(extension)
  if (!unit) return [content.map(nodeText).join("\n")]
  return content
    .filter((node) => node.type === unit)
    .map((node) => {
      const text = nodeText(node)
      const name =
        node.type === "sheet" &&
        node.metadata &&
        "sheetName" in node.metadata &&
        node.metadata.sheetName
      // The sheet's name often says what its numbers are.
      return name && text ? `${name}\n${text}` : text
    })
}

function decodeText(bytes: Uint8Array) {
  const utf16 =
    bytes[0] === 0xff && bytes[1] === 0xfe
      ? "utf-16le"
      : bytes[0] === 0xfe && bytes[1] === 0xff
        ? "utf-16be"
        : null
  if (utf16) return new TextDecoder(utf16).decode(bytes)
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder("windows-1252").decode(bytes)
  }
}

export async function extractDocument(
  bytes: Uint8Array,
  extension: string
): Promise<ExtractedDocument> {
  if (documentTypes[extension]?.startsWith("image/")) {
    throw new UnreadableDocumentError("Scans and images can't be read yet.")
  }

  let parts: string[]
  try {
    if (extension === "pdf") parts = await extractPdf(bytes)
    else if (extension === "txt" || extension === "md") {
      parts = [decodeText(bytes)]
    } else parts = await extractOffice(bytes, extension)
  } catch (error) {
    throw new UnreadableDocumentError(damaged, { cause: error })
  }

  // Postgres text can't hold NUL, nor JSON half an emoji.
  parts = parts.map((part) => part.replaceAll("\0", "").toWellFormed())
  if (!parts.some((part) => part.trim())) {
    throw new UnreadableDocumentError(
      extension === "pdf"
        ? "This PDF is a scan. Scans can't be read yet."
        : "There's no text in this file."
    )
  }
  return { parts }
}
