export const siteConfig = {
  name: "Docsy",
  description: "Docsy: your team's docs, in one workspace.",
  links: {
    // Pages not built yet: update when they exist.
    security: "/security",
    contact: "/contact",
  },
} as const

export const marketingNav = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Security", href: "#security" },
  { label: "Pricing", href: "#pricing" },
] as const
