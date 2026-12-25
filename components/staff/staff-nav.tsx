"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { staffTabs } from "@/config/staff"
import { cn } from "@/lib/utils"

/** Underlined tabs. Each is its own page, so these are links, not Tabs. */
function StaffNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Staff console sections" className="border-b">
      <ul className="flex gap-5 overflow-x-auto">
        {staffTabs.map(({ title, href }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center border-b-2 border-transparent px-0.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:underline",
                  active && "border-foreground text-foreground"
                )}
              >
                {title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { StaffNav }
