"use client"

import { SearchIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState, useTransition } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { libraryHref, type LibraryFilterId } from "@/lib/documents/filters"

const TYPING_PAUSE_MS = 250

/** Filters as you type. The URL holds the query, so it survives a refresh. */
function LibrarySearch({
  query,
  filter,
}: {
  query: string
  filter: LibraryFilterId
}) {
  const router = useRouter()
  const [value, setValue] = useState(query)
  const [requested, setRequested] = useState(query)
  const [shownQuery, setShownQuery] = useState(query)
  const [searching, startSearching] = useTransition()

  // The URL changed on its own (a link, the back button): follow it.
  if (query !== shownQuery) {
    setShownQuery(query)
    if (query !== requested) {
      setRequested(query)
      setValue(query)
    }
  }

  const wanted = value.trim()
  useEffect(() => {
    if (wanted === requested) return
    const timer = setTimeout(() => {
      setRequested(wanted)
      startSearching(() =>
        router.replace(libraryHref({ filter, query: wanted }), {
          scroll: false,
        })
      )
    }, TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [wanted, requested, filter, router])

  return (
    <InputGroup className="h-10 w-full sm:w-64">
      <InputGroupAddon>
        {searching ? <Spinner /> : <SearchIcon />}
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={100}
        placeholder="Filter by name…"
        aria-label="Filter documents by name"
      />
    </InputGroup>
  )
}

export { LibrarySearch }
