"use client"

import { useAuthDialog } from "@/components/auth/auth-dialog-provider"
import { Button } from "@/components/ui/button"
import type { AuthView } from "@/lib/auth/redirects"

/**
 * A Button that opens the auth dialog. Lets server components such as the
 * header and hero add "Sign in" / "Try Docsy free" without becoming clients.
 */
function AuthButton({
  view,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & { view: AuthView }) {
  const { openAuth } = useAuthDialog()
  return (
    <Button
      {...props}
      onClick={(event) => {
        onClick?.(event)
        openAuth(view)
      }}
    />
  )
}

export { AuthButton }
