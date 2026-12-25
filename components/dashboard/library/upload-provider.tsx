"use client"

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import {
  finishUpload,
  startUpload,
} from "@/app/(dashboard)/dashboard/library/actions"
import { UploadDialog } from "@/components/dashboard/library/upload-dialog"
import type { PlanLimit } from "@/components/dashboard/plan-limit-notice"
import { validateFile } from "@/lib/documents/file-types"

const MAX_PARALLEL = 3
const FAILED = "The upload failed. Check your connection and try again."

export type UploadItem = {
  key: string
  file: File
  status: "waiting" | "uploading" | "done" | "error"
  /** 0–100, while uploading. */
  progress: number
  error?: string
  /** False when trying again can't help, e.g. an unsupported type. */
  canRetry?: boolean
}

const UploadContext = createContext<{ openUploads: () => void } | null>(null)

/** Opens the upload dialog from anywhere in the dashboard. */
export function useUploads() {
  const context = use(UploadContext)
  if (!context) throw new Error("useUploads needs an UploadProvider")
  return context
}

/** XMLHttpRequest, because fetch can't report upload progress. */
function postFile(
  { url, fields }: { url: string; fields: Record<string, string> },
  file: File,
  signal: AbortSignal,
  onProgress: (percent: number) => void
) {
  return new Promise<void>((resolve, reject) => {
    const form = new FormData()
    for (const [name, value] of Object.entries(fields)) form.append(name, value)
    form.append("file", file) // S3 ignores fields after the file

    const request = new XMLHttpRequest()
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }
    request.onload = () =>
      request.status >= 200 && request.status < 300
        ? resolve()
        : reject(new Error(`Storage answered ${request.status}`))
    request.onerror = () => reject(new Error("Network error"))
    request.onabort = () => reject(new Error("Cancelled"))
    signal.addEventListener("abort", () => request.abort())
    request.open("POST", url)
    request.send(form)
  })
}

/**
 * Owns the uploads for the whole dashboard, so they carry on when the dialog
 * is closed or the user moves to another page. Render it with the
 * organization's id as `key`: switching organization cancels what's left.
 */
function UploadProvider({
  organizationId,
  limit,
  children,
}: {
  organizationId: string
  /** Set once the library is full. */
  limit?: PlanLimit
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<UploadItem[]>([])
  const queue = useRef<{ key: string; file: File }[]>([])
  const running = useRef(0)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    abort.current = controller
    return () => {
      queue.current = []
      controller.abort()
    }
  }, [])

  const busy = items.some(
    (item) => item.status === "waiting" || item.status === "uploading"
  )
  useEffect(() => {
    if (!busy) return
    // The browser asks before closing the tab mid-upload.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [busy])

  function update(key: string, changes: Partial<UploadItem>) {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...changes } : item))
    )
  }

  async function upload(key: string, file: File, signal: AbortSignal) {
    update(key, { status: "uploading", progress: 0 })
    try {
      const started = await startUpload({
        organizationId,
        name: file.name,
        size: file.size,
      })
      if (signal.aborted) return
      if ("error" in started) {
        update(key, { status: "error", error: started.error, canRetry: true })
        return
      }
      await postFile(started, file, signal, (progress) =>
        update(key, { progress })
      )
      const { error } = await finishUpload(started.id)
      update(
        key,
        error
          ? { status: "error", error, canRetry: true }
          : { status: "done", progress: 100 }
      )
    } catch (error) {
      if (signal.aborted) return
      console.error("[library] upload failed", error)
      update(key, { status: "error", error: FAILED, canRetry: true })
    }
  }

  async function runQueue() {
    const signal = abort.current?.signal
    if (!signal || running.current >= MAX_PARALLEL) return
    running.current += 1
    for (
      let next = queue.current.shift();
      next && !signal.aborted;
      next = queue.current.shift()
    ) {
      await upload(next.key, next.file, signal)
    }
    running.current -= 1
  }

  function enqueue(files: { key: string; file: File }[]) {
    queue.current.push(...files)
    for (let i = 0; i < Math.min(files.length, MAX_PARALLEL); i++) {
      void runQueue()
    }
  }

  function addFiles(files: File[]) {
    const added = files.map((file): UploadItem => {
      const error = validateFile(file)
      return {
        key: crypto.randomUUID(),
        file,
        status: error ? "error" : "waiting",
        progress: 0,
        error: error ?? undefined,
      }
    })
    setItems((current) => [...current, ...added])
    enqueue(added.filter((item) => item.status === "waiting"))
  }

  function retry({ key, file }: UploadItem) {
    update(key, { status: "waiting", progress: 0, error: undefined })
    enqueue([{ key, file }])
  }

  const openUploads = useCallback(() => {
    // Start with a clean list, unless uploads are still going.
    setItems((current) =>
      current.some((i) => i.status === "waiting" || i.status === "uploading")
        ? current
        : []
    )
    setOpen(true)
  }, [])
  const context = useMemo(() => ({ openUploads }), [openUploads])

  return (
    <UploadContext value={context}>
      {children}
      <UploadDialog
        open={open}
        onOpenChange={setOpen}
        items={items}
        busy={busy}
        limit={limit}
        onAddFiles={addFiles}
        onRetry={retry}
      />
    </UploadContext>
  )
}

export { UploadProvider }
