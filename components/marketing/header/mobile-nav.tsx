"use client"

import Link from "next/link"
import { MenuIcon, SearchIcon } from "lucide-react"

import { AuthButton } from "@/components/auth/auth-button"
import { DocsyLogo } from "@/components/shared/logo"
import { marketingNav } from "@/config/site"
import { useSession } from "@/lib/auth/client"
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/redirects"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

function MobileNav() {
  const { data: session } = useSession()

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon-lg" aria-label="Open menu" />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="data-[side=right]:w-full data-[side=right]:sm:max-w-none"
      >
        <SheetHeader className="h-16 justify-center border-b px-4 sm:px-6">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <DocsyLogo />
        </SheetHeader>
        <div className="px-4 sm:px-6">
          <Button
            variant="outline"
            size="lg"
            className="h-10 w-full cursor-pointer justify-start gap-2 px-3 font-normal text-muted-foreground"
          >
            <SearchIcon />
            <span>Search docs</span>
          </Button>
        </div>
        <nav className="flex flex-col px-2 sm:px-4">
          {marketingNav.map((link) => (
            <SheetClose
              key={link.href}
              nativeButton={false}
              render={
                <Link
                  href={link.href}
                  className="rounded-md px-2 py-2.5 text-base text-muted-foreground transition-colors hover:bg-muted hover:text-brand"
                />
              }
            >
              {link.label}
            </SheetClose>
          ))}
        </nav>
        <SheetFooter className="grid grid-cols-2 gap-3 border-t px-4 pt-4 pb-6 sm:px-6">
          {session ? (
            <SheetClose
              nativeButton={false}
              render={
                <Button
                  size="lg"
                  className="col-span-2 h-10"
                  nativeButton={false}
                  render={<Link href={DEFAULT_SIGNED_IN_PATH} />}
                />
              }
            >
              Go to dashboard
            </SheetClose>
          ) : (
            <>
              {/* SheetClose closes the menu; the AuthButton then opens the dialog. */}
              <SheetClose
                render={
                  <AuthButton
                    view="sign-in"
                    variant="outline"
                    size="lg"
                    className="h-10"
                  />
                }
              >
                Sign in
              </SheetClose>
              <SheetClose
                render={
                  <AuthButton view="sign-up" size="lg" className="h-10" />
                }
              >
                Try Docsy free
              </SheetClose>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export { MobileNav }
