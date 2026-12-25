// Profile photo rules, shared by the browser and the server.

/** Photos are stored as squares of this size, in pixels. */
export const AVATAR_SIZE = 512

/** What the browser sends after shrinking. Server actions accept up to 1 MB. */
export const MAX_AVATAR_UPLOAD_BYTES = 900 * 1024

/** The original photo, before the browser shrinks it. */
export const MAX_AVATAR_SOURCE_BYTES = 20 * 1024 * 1024

/** SVG is left out on purpose: it can contain scripts. */
export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp"
