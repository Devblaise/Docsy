/** Docsy's staff console. Only people in the staff table can open it. */
export const staffPaths = {
  overview: "/admin",
  users: "/admin/users",
} as const

export const staffTabs = [
  { title: "Overview", href: staffPaths.overview },
  { title: "Users", href: staffPaths.users },
] as const
