# Decisions and open items

## Decisions made

- **Brand colour token.** One `--brand` CSS variable (amber-500 light, amber-400 dark) exposed as the Tailwind colour `brand`. Use it for every amber accent instead of raw `amber-*` classes. Exception: the logo mark's middle bar uses `bg-amber-400` in both themes, as in the mockups.
- **Shared Container** (`max-w-6xl px-4 sm:px-6`) so the header and every section align.
- **Shared SectionHeading** (eyebrow + h2) and **FeatureCard** so sections stay visually consistent.
- **Theme toggle icons swap with CSS** (`dark:hidden` / `hidden dark:block`), not JS, which avoids a hydration mismatch.
- **Typing indicator** lives in `components/shared/` so the real dashboard chat can reuse it; it stops animating under `prefers-reduced-motion`.
- **Pricing data in `config/pricing.ts`** so a future billing page can reuse it. Only the switch and cards (`pricing-plans.tsx`) are a client component.
- **Unbuilt page links** are centralised in `siteConfig.links` (`config/site.ts`).
- **shadcn files untouched.** Behaviour changes are made from the caller, e.g. the FAQ hides the Accordion chevron with `**:data-[slot=accordion-trigger-icon]:hidden` and adds its own `PlusIcon`.
- **Footer CTA panel is inverted** (`bg-foreground text-background`): dark in light mode, light in dark mode, matching the mockups. Its buttons needed manual colour classes, which goes against the shadcn skill's no-override rule but was the only way to match the design.

- **Footer lives in the marketing layout**, not `page.tsx`, so future marketing pages get it too. Its section links use `/#product` etc. so they work from any page. The copyright year comes from `new Date()` at build time.
- **Swipeable card rows on mobile.** Features (below `sm`) and testimonials (below `md`) scroll sideways with CSS scroll-snap through `marketing/snap-scroll-list.tsx`, then become grids. Chosen over the shadcn `Carousel` because it needs no JavaScript and keeps the sections server components. The row bleeds to the screen edge and the next card peeks in to show there is more. The list is focusable so keyboard users can scroll it.

## Placeholders to replace before launch

- **Testimonials** (Dana Reyes, Marcus Osei, Sara Kim): copied from the mockup. They must be real, approved quotes before launch, since fake testimonials can break advertising rules.
- **"Trusted by" company names** (Northwind Legal, Meridian Capital, …) are text placeholders for real logos.
- **Stats** (100%, 40+, <1.2s, 12M+) are mockup figures, not real ones.
- **FAQ answers** were drafted by Claude from claims made elsewhere on the page. The owner should review them.

## Waiting on the owner

- **Monthly prices** are not in the mockup. They were derived from the "-20% annual" label: Pro **$19**/mo monthly ($15 annual), Business **$49**/mo monthly ($39 annual). Confirm or correct in `config/pricing.ts`.
- **Footer links to unbuilt pages:** Changelog, About, Blog, Careers, Docs, API, Integrations, Status, Privacy, Terms, DPA, SOC 2 (paths in `footerNav`, `config/site.ts`) all 404 for now. Privacy and Terms in particular are needed before launch.
- **`/security` and `/contact` pages don't exist.** "Read the security overview" and "Talk to us" link there and currently 404. Build the pages or change `siteConfig.links`.
- **Buttons with no action yet:** "Sign in", "Try Docsy free" (header, hero, pricing, CTA), "Search docs" and "Try the ⌘K search". They are waiting on the auth modals and command palette.
- **Visual check:** sections were checked with the type checker, lint and the server's HTML, never by screenshot. The owner has been checking the look in the browser.
