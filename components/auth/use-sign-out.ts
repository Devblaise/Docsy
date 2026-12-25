"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { signOut } from "@/lib/auth/client"

/**
 * Signs out and refreshes the page. `redirectTo` is where to go afterwards;
 * leave it out to stay on the current page, which re-renders signed out.
 */
export function useSignOut(redirectTo?: string) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    const { error } = await signOut()
    if (error) {
      setSigningOut(false)
      return
    }
    if (redirectTo) router.replace(redirectTo)
    router.refresh()
  }

  return { signingOut, signOut: handleSignOut }
}
