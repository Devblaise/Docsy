import Link from "next/link"

import { DocsyLogo } from "@/components/landing/docsy-logo"
import { MobileNav } from "@/components/landing/mobile-nav"
import { navLinks } from "@/components/landing/nav-links"
import { ThemeToggle } from "@/components/landing/theme-toggle"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-8 px-4 sm:px-6">
        <DocsyLogo />

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:text-amber-500 dark:hover:text-amber-400 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="lg"
            className="hidden h-9 gap-3 pr-1.5 pl-3 font-normal text-muted-foreground md:inline-flex"
          >
            <span>Search docs</span>
            <Kbd className="border bg-muted/60">⌘K</Kbd>
          </Button>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="lg"
            className="hidden h-9 px-3 sm:inline-flex"
          >
            Sign in
          </Button>
          <Button size="lg" className="hidden h-9 px-4 sm:inline-flex">
            Try Docsy free
          </Button>
          <div className="lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  )
}

export { SiteHeader }
