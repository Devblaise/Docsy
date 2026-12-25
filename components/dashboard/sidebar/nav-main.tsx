"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  dashboardNav,
  dashboardPaths,
  type DashboardNavItem,
  type NavCountKey,
} from "@/config/dashboard"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

type NavCounts = Partial<Record<NavCountKey, number>>

/** Home matches only itself; every other item also matches its sub-pages. */
function isActivePath(pathname: string, href: string) {
  if (href === dashboardPaths.home) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

function NavItems({
  items,
  counts,
}: {
  items: DashboardNavItem[]
  counts: NavCounts
}) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarMenu className="gap-1">
      {items.map((item) => {
        const isActive = isActivePath(pathname, item.href)
        const count = item.countKey ? counts[item.countKey] : undefined

        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              isActive={isActive}
              render={
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  // The mobile sidebar is a sheet: close it once a page is picked.
                  onClick={() => isMobile && setOpenMobile(false)}
                />
              }
              className="h-9 gap-3 px-3 text-sidebar-foreground/70"
            >
              <item.icon />
              <span>{item.title}</span>
            </SidebarMenuButton>
            {count !== undefined ? (
              <SidebarMenuBadge className="top-2! right-2 font-mono text-sidebar-foreground/60">
                {count}
              </SidebarMenuBadge>
            ) : null}
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

/** The sidebar's two link groups: the workspace pages, then "Manage". */
function NavMain({ counts }: { counts: NavCounts }) {
  return (
    <>
      <SidebarGroup className="py-1">
        <SidebarGroupContent>
          <NavItems items={dashboardNav.main} counts={counts} />
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel className="px-3 font-mono font-semibold tracking-wider uppercase">
          Manage
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <NavItems items={dashboardNav.manage} counts={counts} />
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  )
}

export { NavMain }
