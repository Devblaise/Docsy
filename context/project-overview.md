# Project overview

Docsy is a "chat with your documents" product: users upload files and get answers with a citation for every claim. This repo holds its Next.js app. So far only the public landing page is built; the dashboard is next.

## Stack

- **Next.js 16.4** (App Router). It differs from older versions: read `node_modules/next/dist/docs/` before using a Next API (see `CLAUDE.md`).
- **React 19**, **TypeScript**, **Tailwind CSS v4** (config lives in `app/globals.css`, no `tailwind.config`).
- **shadcn/ui**, style `base-nova`, built on **Base UI** (`@base-ui/react`), not Radix:
  - Custom triggers use the `render` prop, not `asChild` (e.g. `render={<Link href="…" />}` plus `nativeButton={false}` on `Button`).
  - All components are already installed in `components/ui/`. Don't edit them; override with `className` from the caller.
  - The shadcn agent skill is installed (`.agents/skills/shadcn`); load it for UI work.
- **lucide-react** icons, **next-themes** for light/dark (press `d` to toggle).
- `cn()` comes from the `cn` package (re-exported by `lib/utils.ts`); it merges Tailwind classes.
- Fonts: Geist (sans) and Geist Mono via `next/font`.

## Folder structure

```
app/
  layout.tsx            root: fonts, ThemeProvider, metadata (from siteConfig)
  globals.css           theme tokens, --brand colour, typing keyframes
  (marketing)/          route group, not in the URL
    layout.tsx          SiteHeader + <main> + SiteFooter
    page.tsx            landing page "/": lists sections in order
components/
  ui/                   shadcn components (CLI-managed, don't move)
  providers/            theme-provider.tsx
  shared/               used across the whole app
    container.tsx       max-w-6xl + side padding; every section uses it
    logo.tsx            DocsyLogo (mark + wordmark) and DocsyMark
    theme-toggle.tsx    moon/sun button, swaps via CSS (no hydration flash)
    typing-indicator.tsx  WhatsApp-style 3-dot bounce (reusable in dashboard chat)
  marketing/            landing-page-only
    header/             site-header.tsx, mobile-nav.tsx (full-screen Sheet)
    hero/               hero.tsx, hero-preview.tsx (mock chat window)
    pricing/            pricing.tsx, pricing-plans.tsx (client), pricing-card.tsx
    section-heading.tsx amber eyebrow + h2 (+ optional description, align start|center)
    feature-card.tsx    Card with marker (number or icon) + title + description
    snap-scroll-list.tsx  cards that swipe sideways on mobile, grid from a breakpoint up
    trusted-by.tsx, how-it-works.tsx, features.tsx, privacy.tsx, stats.tsx,
    testimonials.tsx, faq.tsx, footer-cta.tsx, site-footer.tsx
config/
  site.ts               siteConfig (name, description, links), marketingNav, footerNav
  pricing.ts            plans, prices per billing period, features
hooks/, lib/            shadcn-managed (use-mobile, highlighter, utils)
ui-design/              reference mockups (landing/ and dashboard/, light + dark)
context/                these notes
```

## Conventions

- **Routes in `app/`, code outside it.** Group routes by area with route groups (`(marketing)`, later e.g. `(dashboard)`).
- **One component per section.** A section gets its own folder once it has several parts (header, hero, pricing).
- **Content as data.** Lists such as steps, features, FAQs and stats are arrays at the top of their component file. Data shared with other areas lives in `config/` (pricing, nav, site links).
- **Server components by default.** Mark only the interactive part `"use client"` (theme toggle, mobile nav, pricing switch).
- **Semantic colours only** (`bg-background`, `text-muted-foreground`, …). The brand amber is the `brand` token: `text-brand`, `bg-brand/15`, `border-brand`. It is amber-500 in light mode and amber-400 in dark mode, defined in `globals.css`.
- **Section anatomy:** `<section id=… aria-labelledby=… className="scroll-mt-16 py-16|py-24">` → `<Container>` → `<SectionHeading>` → content. `scroll-mt-16` keeps anchors clear of the sticky 64px header.
- **Banded sections** (features, stats, pricing) use `border-y bg-muted/40`; cards inside them use `bg-background`.
- **Accessibility:** semantic lists (`ol`, `ul`, `dl`), `figure` + `blockquote` for quotes, `aria-hidden` on decorative icons, `motion-reduce` on animations.
- **Imports:** named exports, `@/` alias. Run Prettier on new files (`npx prettier --write …`).
