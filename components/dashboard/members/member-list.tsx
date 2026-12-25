import { MemberActions } from "@/components/dashboard/members/member-actions"
import { UserAvatar, type AvatarUser } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { assignableRoles, roleLabel } from "@/lib/organization-roles"

type Member = { id: string; userId: string; role: string; user: AvatarUser }

function MemberList({
  members,
  currentUserId,
  viewerRole,
}: {
  members: Member[]
  currentUserId: string
  viewerRole: string
}) {
  const roles = assignableRoles(viewerRole)

  return (
    <Card className="gap-0 py-0">
      <ItemGroup className="gap-0">
        {members.map(({ id, userId, role, user }) => {
          const isSelf = userId === currentUserId
          // Admins can't manage owners, and nobody changes their own role here.
          const canEdit =
            !isSelf &&
            roles.length > 0 &&
            (role !== "owner" || viewerRole === "owner")

          return (
            <Item
              key={id}
              role="listitem"
              className="flex-nowrap gap-3 rounded-none border-0 border-border px-5 py-4 not-last:border-b"
            >
              <ItemMedia>
                <UserAvatar user={user} className="size-9" />
              </ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle>
                  {user.name}
                  {isSelf ? (
                    <span className="font-normal text-muted-foreground">
                      (you)
                    </span>
                  ) : null}
                </ItemTitle>
                <ItemDescription className="truncate">
                  {user.email}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Badge variant={role === "member" ? "outline" : "secondary"}>
                  {roleLabel(role)}
                </Badge>
                {canEdit ? (
                  <MemberActions
                    memberId={id}
                    name={user.name}
                    role={role}
                    roles={roles}
                  />
                ) : roles.length > 0 ? (
                  // Keeps the badges lined up with rows that have a menu.
                  <span aria-hidden="true" className="size-8" />
                ) : null}
              </ItemActions>
            </Item>
          )
        })}
      </ItemGroup>
    </Card>
  )
}

export { MemberList }
