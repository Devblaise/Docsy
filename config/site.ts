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

// Section links start with "/" so they also work from other pages.
// Every other page is not built yet: update when they exist.
export const footerNav = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#product" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Security", href: "/#security" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: siteConfig.links.contact },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "API", href: "/docs/api" },
      { label: "Integrations", href: "/integrations" },
      { label: "Status", href: "/status" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "DPA", href: "/dpa" },
      { label: "SOC 2", href: "/soc-2" },
    ],
  },
] as const
