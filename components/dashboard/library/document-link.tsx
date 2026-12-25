import { documentFilePath, opensInBrowser } from "@/lib/documents/file-types"

/**
 * Opens the file in a tab, or downloads it if browsers can't show it. A plain
 * anchor: next/link would prefetch the file.
 */
function DocumentLink({
  document,
  ...props
}: Omit<React.ComponentProps<"a">, "href" | "target"> & {
  document: { id: string; extension: string }
}) {
  return (
    <a
      href={documentFilePath(document.id)}
      target={opensInBrowser(document.extension) ? "_blank" : undefined}
      {...props}
    />
  )
}

export { DocumentLink }
