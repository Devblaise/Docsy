import { getSessionCookie } from "better-auth/cookies"
import { NextResponse, type NextRequest } from "next/server"

import { authRedirectPath } from "@/lib/auth/redirects"

/**
 * Optimistic check: only looks for the session cookie, without a database
 * call, and sends signed-out visitors to sign in. It can be fooled by a stale
 * or forged cookie, so every protected page still calls requireSession().
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) {
    return NextResponse.next()
  }

  const { pathname, search } = request.nextUrl
  const target = authRedirectPath("sign-in", {
    next: pathname + search,
    notice: "session-required",
  })
  return NextResponse.redirect(new URL(target, request.url))
}

export const config = {
  // Protected areas. Add new app sections here.
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/invite/:path*",
    "/admin/:path*",
  ],
}
