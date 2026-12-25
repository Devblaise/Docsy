"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { settingsTabs } from "@/config/dashboard"
import { cn } from "@/lib/utils"

/**
 * Profile / Billing / Danger zone. They're separate pages, so this is a nav
 * of links (with aria-current) styled like the shadcn tab list, rather than
 * Tabs, whose ARIA roles are for panels on one page.
 */
function SettingsNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Settings sections">
      <ul className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-muted p-[3px]">
        {settingsTabs.map((tab) => {
          const active = pathname === tab.href
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                  active && "bg-background text-foreground shadow-sm"
                )}
              >
                {tab.title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { SettingsNav }
