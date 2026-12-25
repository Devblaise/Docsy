"use client"

import { SearchIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { dashboardPaths } from "@/config/dashboard"

/** Searches on submit: each search calls the embedding service. */
function SearchForm({
  query,
  maxLength,
}: {
  query: string
  maxLength: number
}) {
  const router = useRouter()
  const [value, setValue] = useState(query)
  const [searching, startSearching] = useTransition()

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        const wanted = value.trim()
        if (!wanted) return
        startSearching(() =>
          router.push(
            `${dashboardPaths.search}?${new URLSearchParams({ q: wanted })}`
          )
        )
      }}
    >
      <InputGroup className="h-13 rounded-xl shadow-sm">
        <InputGroupAddon className="pl-4">
          {searching ? <Spinner /> : <SearchIcon />}
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={maxLength}
          placeholder="Search inside your documents…"
          aria-label="Search inside your documents"
          className="text-[15px] md:text-[15px]"
        />
        <InputGroupAddon align="inline-end" className="pr-3">
          <InputGroupButton
            type="submit"
            variant="default"
            size="sm"
            className="h-9 px-4"
          >
            Search
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

export { SearchForm }
