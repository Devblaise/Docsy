import "server-only"

import { randomUUID } from "node:crypto"
import sharp from "sharp"

import { AVATAR_SIZE } from "@/lib/avatar"
import { deleteUserAvatars, storeAvatar } from "@/lib/storage"

const ALLOWED_FORMATS = ["jpeg", "png", "webp"]

/**
 * Redraws an uploaded photo as a square WebP. Only pixels survive, so
 * location data and anything hidden in the file don't. Null if it isn't a
 * photo we accept, whatever its name or type says.
 */
async function toAvatar(bytes: Uint8Array) {
  try {
    const image = sharp(bytes, { limitInputPixels: 4096 * 4096 })
    const { format } = await image.metadata()
    if (!ALLOWED_FORMATS.includes(format)) return null
    return await image
      .autoOrient()
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover" })
      .webp({ quality: 85 })
      .toBuffer()
  } catch {
    return null
  }
}

/** Stores a new photo and returns its URL, or null if it isn't a valid image. */
export async function saveAvatar(userId: string, bytes: Uint8Array) {
  const avatar = await toAvatar(bytes)
  if (!avatar) return null
  // A new name each time, so browsers can cache photos forever.
  const file = `${randomUUID()}.webp`
  await storeAvatar(userId, file, avatar)
  return { file, url: `/api/avatars/${encodeURIComponent(userId)}/${file}` }
}

/** Clears photos no longer in use. Never fails: leftovers go next time. */
export async function cleanUpAvatars(userId: string, keepFile?: string) {
  try {
    await deleteUserAvatars(userId, keepFile)
  } catch (error) {
    console.error("[settings] couldn't delete old photos", error)
  }
}
