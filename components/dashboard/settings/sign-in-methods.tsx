"use client"

import { useState } from "react"

import { GitHubIcon, GoogleIcon } from "@/components/auth/provider-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FieldError } from "@/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { dashboardPaths } from "@/config/dashboard"
import { authClient } from "@/lib/auth/client"
import type { SocialProviderId } from "@/lib/auth"

const providers: Record<
  SocialProviderId,
  { label: string; icon: React.ComponentType<React.ComponentProps<"svg">> }
> = {
  google: { label: "Google", icon: GoogleIcon },
  github: { label: "GitHub", icon: GitHubIcon },
}

/**
 * Takes the place of the mockup's "Password" card: Docsy has no passwords,
 * people sign in with Google or GitHub. Lists both, and links a new one.
 */
function SignInMethods({
  linked,
  available,
}: {
  linked: SocialProviderId[]
  available: SocialProviderId[]
}) {
  const [linking, setLinking] = useState<SocialProviderId | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function link(provider: SocialProviderId) {
    setLinking(provider)
    setError(null)
    // Redirects to the provider and back; only returns here on failure.
    const { error } = await authClient.linkSocial({
      provider,
      callbackURL: dashboardPaths.settings,
    })
    if (error) {
      setError(`We couldn't connect ${providers[provider].label}.`)
      setLinking(null)
    }
  }

  const shown = (Object.keys(providers) as SocialProviderId[]).filter(
    (id) => linked.includes(id) || available.includes(id)
  )

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Sign-in methods</CardTitle>
        <CardDescription>
          Docsy has no password. You sign in with these accounts.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ItemGroup className="gap-3">
          {shown.map((id) => {
            const { label, icon: Icon } = providers[id]
            const isLinked = linked.includes(id)
            return (
              <Item key={id} variant="outline" role="listitem">
                <ItemMedia variant="icon">
                  <Icon aria-hidden="true" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{label}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  {isLinked ? (
                    <Badge variant="secondary">Connected</Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={linking !== null}
                      onClick={() => link(id)}
                    >
                      {linking === id ? (
                        <Spinner data-icon="inline-start" />
                      ) : null}
                      Connect
                    </Button>
                  )}
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
        {error ? <FieldError>{error}</FieldError> : null}
      </CardContent>
    </Card>
  )
}

export { SignInMethods }
