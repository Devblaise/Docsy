"use client"

import Link from "next/link"
import { MenuIcon, SearchIcon } from "lucide-react"

import { DocsyLogo } from "@/components/landing/docsy-logo"
import { navLinks } from "@/components/landing/nav-links"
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
          {navLinks.map((link) => (
            <SheetClose
              key={link.href}
              nativeButton={false}
              render={
                <Link
                  href={link.href}
                  className="rounded-md px-2 py-2.5 text-base text-muted-foreground transition-colors hover:bg-muted hover:text-amber-500 dark:hover:text-amber-400"
                />
              }
            >
              {link.label}
            </SheetClose>
          ))}
        </nav>
        <SheetFooter className="grid grid-cols-2 gap-3 border-t px-4 pt-4 pb-6 sm:px-6">
          <Button variant="outline" size="lg" className="h-10">
            Sign in
          </Button>
          <Button size="lg" className="h-10">
            Try Docsy free
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export { MobileNav }
