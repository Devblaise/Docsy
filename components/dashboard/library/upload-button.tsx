"use client"

import { ArrowUpFromLineIcon } from "lucide-react"

import { useUploads } from "@/components/dashboard/library/upload-provider"
import { Button } from "@/components/ui/button"

function UploadButton() {
  const { openUploads } = useUploads()

  return (
    <Button size="lg" className="h-10 px-4" onClick={openUploads}>
      <ArrowUpFromLineIcon data-icon="inline-start" />
      Upload documents
    </Button>
  )
}

export { UploadButton }
