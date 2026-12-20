import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type AvatarUser = {
  name: string
  email: string
  image?: string | null
}

/** "Ada Lovelace" → "AL", "plato" → "P"; falls back to the email's first letter. */
function getInitials({ name, email }: Pick<AvatarUser, "name" | "email">) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters =
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : (words[0]?.[0] ?? email[0] ?? "?")
  return letters.toUpperCase()
}

/**
 * The signed-in user's avatar: their provider photo when there is one,
 * otherwise initials on the amber brand gradient.
 */
function UserAvatar({
  user,
  className,
  ...props
}: React.ComponentProps<typeof Avatar> & { user: AvatarUser }) {
  return (
    <Avatar className={cn("after:border-transparent", className)} {...props}>
      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
      <AvatarFallback className="bg-linear-to-br from-amber-400 to-amber-700 font-semibold text-neutral-950 dark:from-amber-300 dark:to-amber-600">
        {getInitials(user)}
      </AvatarFallback>
    </Avatar>
  )
}

export { UserAvatar, getInitials, type AvatarUser }
