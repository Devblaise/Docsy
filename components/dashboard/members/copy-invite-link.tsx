"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { invitePath } from "@/lib/organization-roles"

function CopyInviteLink({
  invitationId,
  email,
}: {
  invitationId: string
  email: string
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        window.location.origin + invitePath(invitationId)
      )
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={copy}
      onBlur={() => setStatus("idle")}
    >
      {status === "copied" ? (
        <CheckIcon data-icon="inline-start" />
      ) : (
        <CopyIcon data-icon="inline-start" />
      )}
      <span aria-live="polite">
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Couldn't copy"
            : "Copy link"}
      </span>
      <span className="sr-only"> for {email}</span>
    </Button>
  )
}

export { CopyInviteLink }
