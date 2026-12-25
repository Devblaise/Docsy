import {
  ChartLineIcon,
  HouseIcon,
  LibraryIcon,
  MessageSquareIcon,
  SearchIcon,
  SettingsIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

/** Every dashboard route in one place. Pages not built yet 404 for now. */
export const dashboardPaths = {
  home: "/dashboard",
  chats: "/dashboard/chats",
  newChat: "/dashboard/chats/new",
  library: "/dashboard/library",
  search: "/dashboard/search",
  members: "/dashboard/members",
  usage: "/dashboard/usage",
  settings: "/dashboard/settings",
  billing: "/dashboard/settings/billing",
  dangerZone: "/dashboard/settings/danger-zone",
} as const

export function chatPath(id: string) {
  return `${dashboardPaths.chats}/${id}`
}

/** A new chat with the question and documents already filled in. */
export function newChatPath(question: string, documentIds: string[]) {
  const params = new URLSearchParams({ q: question })
  if (documentIds.length > 0) params.set("documents", documentIds.join(","))
  return `${dashboardPaths.newChat}?${params}`
}

/** Sidebar counters, filled in by the layout. */
export type NavCountKey = "chats" | "library"

export type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  /** Shows a count on the right, e.g. the number of chats. */
  countKey?: NavCountKey
}

export const dashboardNav: {
  main: DashboardNavItem[]
  manage: DashboardNavItem[]
} = {
  main: [
    { title: "Home", href: dashboardPaths.home, icon: HouseIcon },
    {
      title: "Chats",
      href: dashboardPaths.chats,
      icon: MessageSquareIcon,
      countKey: "chats",
    },
    {
      title: "Library",
      href: dashboardPaths.library,
      icon: LibraryIcon,
      countKey: "library",
    },
    { title: "Search", href: dashboardPaths.search, icon: SearchIcon },
  ],
  manage: [
    { title: "Members", href: dashboardPaths.members, icon: UsersIcon },
    { title: "Usage", href: dashboardPaths.usage, icon: ChartLineIcon },
    { title: "Settings", href: dashboardPaths.settings, icon: SettingsIcon },
  ],
}

/** Sections of /dashboard/settings, shown as tabs. */
export const settingsTabs = [
  { title: "Profile", href: dashboardPaths.settings },
  { title: "Billing", href: dashboardPaths.billing },
  { title: "Danger zone", href: dashboardPaths.dangerZone },
] as const
