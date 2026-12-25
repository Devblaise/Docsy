// What the library accepts. Shared by the upload dialog and the server, which
// checks everything again.

/** Extension → content type. The server picks the type, never the browser. */
export const documentTypes: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  odt: "application/vnd.oasis.opendocument.text",
  rtf: "application/rtf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odp: "application/vnd.oasis.opendocument.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  csv: "text/csv",
  txt: "text/plain",
  md: "text/markdown",
  // Scans
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  tif: "image/tiff",
  tiff: "image/tiff",
}

/** For `<input accept>`. */
export const acceptedExtensions = Object.keys(documentTypes)
  .map((extension) => `.${extension}`)
  .join(",")

export const MAX_FILE_MB = 50
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024
export const MAX_NAME_LENGTH = 255

/** "Q3 Report.PDF" → "pdf"; "" when there's no extension. */
export function fileExtension(name: string) {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ""
}

/** Office formats from before 2007, which can't be read. */
const legacyFormats: Record<string, string> = {
  doc: "docx",
  ppt: "pptx",
  xls: "xlsx",
}

const partUnits: Record<string, "page" | "slide" | "sheet"> = {
  pdf: "page",
  pptx: "slide",
  odp: "slide",
  xlsx: "sheet",
  ods: "sheet",
}

const partLabels = { page: "p.", slide: "slide ", sheet: "sheet " }

/** Where a passage is, for citations: "p.12", "slide 3". */
export function partLabel(extension: string, part: number | null) {
  const unit = partUnit(extension)
  return unit && part !== null ? `${partLabels[unit]}${part}` : null
}

/** What a format is divided into, or null (Word files have no fixed pages). */
export function partUnit(extension: string) {
  return partUnits[extension] ?? null
}

/** Why a file can't be uploaded, or null when it can. */
export function validateFile({ name, size }: { name: string; size: number }) {
  const extension = fileExtension(name)
  if (Object.hasOwn(legacyFormats, extension)) {
    return `Save it as .${legacyFormats[extension]} and upload that instead.`
  }
  if (!Object.hasOwn(documentTypes, extension)) {
    return "This file type isn't supported."
  }
  if (name.length > MAX_NAME_LENGTH) return "The file name is too long."
  if (!Number.isInteger(size) || size < 0) return "This file can't be read."
  if (size === 0) return "This file is empty."
  if (size > MAX_FILE_BYTES) return `Larger than ${MAX_FILE_MB} MB.`
  return null
}

const viewableExtensions = new Set(["pdf", "png", "jpg", "jpeg", "webp", "txt"])

/** Browsers show these in a tab; anything else downloads. */
export function opensInBrowser(extension: string) {
  return viewableExtensions.has(extension)
}

/** The app's own link to a file. It checks access, then redirects to storage. */
export function documentFilePath(
  id: string,
  { download = false }: { download?: boolean } = {}
) {
  return `/api/documents/${id}/file${download ? "?download=1" : ""}`
}

/** Opens a PDF at the page; browsers have no equivalent for other formats. */
export function documentPartPath(
  { id, extension }: { id: string; extension: string },
  part: number | null
) {
  const path = documentFilePath(id)
  return extension === "pdf" && part !== null ? `${path}#page=${part}` : path
}
