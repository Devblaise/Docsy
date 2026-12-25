"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { resumeIndexing } from "@/app/(dashboard)/dashboard/library/actions"

const ACTIVE_MS = 5_000
const WAITING_MS = 60_000

/**
 * Rendered while documents are waiting or being indexed: refreshes the page
 * until they're done, and restarts any that were left behind.
 */
function IndexingWatcher({ active }: { active: boolean }) {
  const router = useRouter()

  useEffect(() => {
    void resumeIndexing()
    const resume = setInterval(() => {
      if (!document.hidden) void resumeIndexing()
    }, WAITING_MS)
    return () => clearInterval(resume)
  }, [])

  useEffect(() => {
    const refresh = setInterval(
      () => {
        if (!document.hidden) router.refresh()
      },
      active ? ACTIVE_MS : WAITING_MS
    )
    return () => clearInterval(refresh)
  }, [active, router])

  return null
}

export { IndexingWatcher }
