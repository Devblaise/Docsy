"use client"

import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"
import { useTransition } from "react"

import { switchOrganization } from "@/app/(dashboard)/dashboard/members/actions"
import { getInitials } from "@/components/shared/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"

type Workspace = { id: string; name: string }

function WorkspaceName({ name }: { name: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background text-[11px] font-semibold"
      >
        {getInitials({ name, email: "" })}
      </span>
      <span className="truncate text-sm font-semibold">{name}</span>
    </>
  )
}

/**
 * Workspace name with its initials tile ("MW"). People who joined a second
 * organization through an invite get a menu to switch between them.
 */
function WorkspaceLabel({
  current,
  organizations,
}: {
  current: Workspace
  organizations: Workspace[]
}) {
  const [switching, startSwitching] = useTransition()

  if (organizations.length < 2) {
    return (
      <div className="flex items-center gap-3 px-3 pt-4 pb-2">
        <WorkspaceName name={current.name} />
      </div>
    )
  }

  return (
    <div className="px-1 pt-3 pb-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={switching}
          aria-label={`Switch organization, current: ${current.name}`}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <WorkspaceName name={current.name} />
          {switching ? (
            <Spinner className="ml-auto" />
          ) : (
            <ChevronsUpDownIcon className="ml-auto size-4 shrink-0 text-muted-foreground" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent className="p-1.5">
          <DropdownMenuGroup>
            {organizations.map(({ id, name }) => (
              <DropdownMenuItem
                key={id}
                className="gap-2.5 px-2.5 py-2"
                aria-current={id === current.id ? "true" : undefined}
                onClick={() => {
                  if (id === current.id) return
                  startSwitching(() => switchOrganization(id))
                }}
              >
                <span className="truncate">{name}</span>
                {id === current.id ? <CheckIcon className="ml-auto" /> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export { WorkspaceLabel }
