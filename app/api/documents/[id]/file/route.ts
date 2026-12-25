import type { NextRequest } from "next/server"

import { dashboardPaths } from "@/config/dashboard"
import { requireSession } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { opensInBrowser } from "@/lib/documents/file-types"
import { signDownload } from "@/lib/storage"

/**
 * Opens or downloads a document: checks the viewer belongs to its
 * organization, then redirects to a short-lived storage URL. Someone else's
 * document looks the same as a missing one.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user } = await requireSession(dashboardPaths.library)
  const { id } = await params

  const document = await db.document.findFirst({
    where: {
      id,
      status: { not: "uploading" },
      organization: { members: { some: { userId: user.id } } },
    },
    select: { id: true, organizationId: true, name: true, extension: true },
  })
  if (!document) return new Response("Not found", { status: 404 })

  const download =
    request.nextUrl.searchParams.has("download") ||
    !opensInBrowser(document.extension)
  return new Response(null, {
    status: 302,
    headers: {
      Location: await signDownload(
        document,
        download ? "attachment" : "inline"
      ),
      "Cache-Control": "private, no-store",
    },
  })
}
