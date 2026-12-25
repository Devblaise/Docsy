"use client"

import { useRef, useState, useTransition } from "react"

import {
  removeAvatar,
  uploadAvatar,
  type FormState,
} from "@/app/(dashboard)/dashboard/settings/actions"
import { UserAvatar, type AvatarUser } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import {
  AVATAR_ACCEPT,
  AVATAR_SIZE,
  MAX_AVATAR_SOURCE_BYTES,
} from "@/lib/avatar"

/**
 * Crops the middle of a photo to a small square, so a 10 MB phone photo
 * uploads in a moment. Throws if the browser can't read the file.
 */
async function shrinkPhoto(file: File) {
  const bitmap = await createImageBitmap(file)
  try {
    const side = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = AVATAR_SIZE
    const context = canvas.getContext("2d")
    if (!context) throw new Error("No canvas")
    // JPEG has no transparency; without this it would turn black.
    context.fillStyle = "white"
    context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE)
    context.imageSmoothingQuality = "high"
    context.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      AVATAR_SIZE,
      AVATAR_SIZE
    )
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Empty image"))),
        "image/jpeg",
        0.92
      )
    )
  } finally {
    bitmap.close()
  }
}

/** The profile photo with its Upload and Remove buttons. Saves straight away. */
function AvatarField({ user }: { user: AvatarUser }) {
  const input = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<FormState>({})
  const [uploading, startUploading] = useTransition()
  const [removing, startRemoving] = useTransition()
  const busy = uploading || removing

  function upload(file: File) {
    setState({})
    if (file.size > MAX_AVATAR_SOURCE_BYTES) {
      setState({ status: "error", message: "Choose a photo under 20 MB." })
      return
    }
    startUploading(async () => {
      let photo: Blob
      try {
        photo = await shrinkPhoto(file)
      } catch {
        setState({
          status: "error",
          message: "We couldn't read that file. Use a JPG, PNG or WebP photo.",
        })
        return
      }
      const formData = new FormData()
      formData.set("photo", photo, "photo.jpg")
      try {
        setState(await uploadAvatar(formData))
      } catch {
        // The request itself failed, e.g. offline.
        setState({
          status: "error",
          message: "We couldn't upload your photo. Please try again.",
        })
      }
    })
  }

  function remove() {
    setState({})
    startRemoving(async () => {
      try {
        setState(await removeAvatar())
      } catch {
        setState({
          status: "error",
          message: "We couldn't remove your photo. Please try again.",
        })
      }
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <UserAvatar user={user} className="size-16 text-xl" />
      <input
        ref={input}
        type="file"
        accept={AVATAR_ACCEPT}
        aria-label="Profile photo"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Lets the same file be chosen again after an error.
          event.target.value = ""
          if (file) upload(file)
        }}
      />
      <Button
        variant="outline"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        {uploading ? <Spinner data-icon="inline-start" /> : null}
        Upload new
      </Button>
      <Button variant="outline" disabled={!user.image || busy} onClick={remove}>
        {removing ? <Spinner data-icon="inline-start" /> : null}
        Remove
      </Button>
      {state.status === "error" ? (
        <FieldError className="basis-full">{state.message}</FieldError>
      ) : null}
      <p role="status" className="sr-only">
        {state.status === "success" ? state.message : null}
      </p>
    </div>
  )
}

export { AvatarField }
