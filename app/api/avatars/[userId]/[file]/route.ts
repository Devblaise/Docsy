import { getSession } from "@/lib/auth/session"
import { getStoredAvatar } from "@/lib/storage"

const USER_ID = /^[\w-]+$/
const FILE_NAME = /^[0-9a-f-]{36}\.webp$/

/**
 * Serves an uploaded profile photo to signed-in people. The bucket is private,
 * and the random file name is only known to those who are shown the photo.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/avatars/[userId]/[file]">
) {
  const { userId, file } = await params
  const valid = USER_ID.test(userId) && FILE_NAME.test(file)
  if (!valid || !(await getSession())) {
    return new Response("Not found", { status: 404 })
  }

  const avatar = await getStoredAvatar(userId, file)
  if (!avatar) return new Response("Not found", { status: 404 })

  return new Response(avatar, {
    headers: {
      "Content-Type": "image/webp",
      // Each photo has its own URL, so it never changes.
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
