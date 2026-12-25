import type { Metadata } from "next"
import { SearchIcon } from "lucide-react"
import Form from "next/form"
import Link from "next/link"

import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { staffPaths } from "@/config/staff"
import { requireStaff } from "@/lib/auth/staff"
import { db } from "@/lib/db"
import { formatDate } from "@/lib/format"
import { roleLabel } from "@/lib/organization-roles"

export const metadata: Metadata = { title: "Users · Staff console" }

const PAGE_SIZE = 20

function usersHref(query: string, page: number) {
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (page > 1) params.set("page", String(page))
  const search = params.toString()
  return search ? `${staffPaths.users}?${search}` : staffPaths.users
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? ""
}

/** Read-only. Actions on accounts need their own staff check and a log. */
export default async function StaffUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireStaff(staffPaths.users)

  const params = await searchParams
  const query = first(params.q).trim().slice(0, 100)
  const where = query
    ? {
        OR: [
          { name: { contains: query, mode: "insensitive" as const } },
          { email: { contains: query, mode: "insensitive" as const } },
        ],
      }
    : {}

  const total = await db.user.count({ where })
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const requested = Number.parseInt(first(params.page), 10) || 1
  const page = Math.min(Math.max(requested, 1), pageCount)
  const users = await db.user.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      members: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          role: true,
          organization: { select: { name: true } },
        },
      },
    },
  })
  const start = (page - 1) * PAGE_SIZE

  return (
    <div className="flex flex-col gap-4">
      <Form action={staffPaths.users} className="w-full sm:max-w-sm">
        <InputGroup className="h-10">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            key={query}
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search by name or email…"
            aria-label="Search users"
          />
        </InputGroup>
      </Form>

      <Card className="gap-0 py-0">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="pl-5">User</TableHead>
              <TableHead>Organizations</TableHead>
              <TableHead className="pr-5">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="py-3 pl-5">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={user} />
                    <div className="grid leading-tight">
                      <span className="font-medium">{user.name}</span>
                      <span className="text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-normal">
                  {user.members.length > 0
                    ? user.members
                        .map(
                          (m) => `${m.organization.name} (${roleLabel(m.role)})`
                        )
                        .join(", ")
                    : "None"}
                </TableCell>
                <TableCell className="pr-5 text-muted-foreground">
                  {formatDate(user.createdAt)}
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="py-8 text-center text-muted-foreground"
                >
                  No users match “{query}”.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
          <p className="text-sm text-muted-foreground tabular-nums">
            {total === 0
              ? "0 users"
              : `${start + 1}–${start + users.length} of ${total}`}
          </p>
          {pageCount > 1 ? (
            <nav aria-label="Pages" className="flex gap-2">
              {page > 1 ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={usersHref(query, page - 1)} />}
                >
                  Previous
                </Button>
              ) : null}
              {page < pageCount ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={usersHref(query, page + 1)} />}
                >
                  Next
                </Button>
              ) : null}
            </nav>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
