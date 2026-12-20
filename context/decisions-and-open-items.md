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
- **Auth is a dialog, not pages.** Sign-in and sign-up are two views of one dialog on the marketing pages. Server code reaches it with `/?auth=sign-in&next=…&notice=…`; OAuth failures come back as `&error=<code>`.
- **Google and GitHub are the only sign-in methods** (owner decision, 2026-12-21): no passwords to store, reset or leak, no email sending (Resend removed), and both providers verify email addresses. A new account is created on first sign-in, so sign-in and sign-up differ only in wording. Google uses `prompt: "select_account"`. Accounts with the same email link across the two providers (`trustedProviders`). OAuth tokens are encrypted; the open-redirect guard on `next` stays.
- **OAuth providers turn on by env.** Google/GitHub are added only when both their client ID and secret are set; until then the buttons show "isn't available yet".
- **Neon: two URLs**, named as `neon env pull` and the Vercel–Neon integration name them: `DATABASE_URL` (pooled, PgBouncer) for the app, `DATABASE_URL_UNPOOLED` (direct) for Prisma migrations.
- **Driver: node-postgres, not the Neon serverless driver.** Per the Neon and Prisma skills for Vercel Fluid compute: `@prisma/adapter-pg` over a `pg.Pool` registered with `attachDatabasePool` (frees idle connections before a function suspends; no-op off Vercel). The Neon serverless driver is for edge/short-lived runtimes; nothing here queries the database from the edge.
- **`DATABASE_URL` uses `sslmode=verify-full`** (Neon shows `require`): node-postgres v9 will downgrade `require` to encrypt-without-verifying. `DATABASE_URL_UNPOOLED` keeps `require`, since it's read by Prisma's migration engine, not node-postgres.
- **Auth stays self-managed Better Auth** (not Neon Auth/Managed Better Auth): the neon-auth skill says to keep an existing Better Auth setup unless asked to migrate.
- **Client IP for rate limits** comes from `x-vercel-forwarded-for`, then `x-forwarded-for`. If the host changes, revisit `advanced.ipAddress` in `lib/auth/index.ts`: without a trusted IP every visitor shares one rate-limit bucket.
- **OAuth tokens encrypted at rest** (`account.encryptOAuthTokens`). Changing `BETTER_AUTH_SECRET` makes stored tokens unreadable (users just sign in with the provider again).
- **Rate limits:** Better Auth's built-in rule limits `/sign-in/*` to 3 per 10 s per IP; storage is the database so limits survive cold starts. Custom rule keys, if added, omit `/api/auth` (this version matches paths after stripping the base path).

## Placeholders to replace before launch

- **Testimonials** (Dana Reyes, Marcus Osei, Sara Kim): copied from the mockup. They must be real, approved quotes before launch, since fake testimonials can break advertising rules.
- **"Trusted by" company names** (Northwind Legal, Meridian Capital, …) are text placeholders for real logos.
- **Stats** (100%, 40+, <1.2s, 12M+) are mockup figures, not real ones.
- **FAQ answers** were drafted by Claude from claims made elsewhere on the page. The owner should review them.

## Waiting on the owner

- **Monthly prices** are not in the mockup. They were derived from the "-20% annual" label: Pro **$19**/mo monthly ($15 annual), Business **$49**/mo monthly ($39 annual). Confirm or correct in `config/pricing.ts`.
- **Footer links to unbuilt pages:** Changelog, About, Blog, Careers, Docs, API, Integrations, Status, Privacy, Terms, DPA, SOC 2 (paths in `footerNav`, `config/site.ts`) all 404 for now. Privacy and Terms in particular are needed before launch.
- **`/security` and `/contact` pages don't exist.** "Read the security overview" and "Talk to us" link there and currently 404. Build the pages or change `siteConfig.links`.
- **Buttons with no action yet:** "Search docs" and "Try the ⌘K search" (waiting on the command palette).
- **Auth setup to finish for production:** set the Neon URLs, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and the Google/GitHub credentials per Vercel environment, and add the production callback URLs (`{BETTER_AUTH_URL}/api/auth/callback/google|github`) to both OAuth apps.
- **All pricing buttons open sign-up**, including "Get Business". Should Business go to sales/contact instead?
- **Signed-in header** reads the session on the client (`useSession`) so marketing pages stay static. While it loads, the visitor buttons hold their space invisibly so signed-in users don't see "Sign in" flash. Signing out on the landing page stays on the page; on the dashboard it goes to `/`.
- **"Manage account" links to `/dashboard/settings`** (`MANAGE_ACCOUNT_PATH`), which doesn't exist yet: 404 until the settings page (`dashboard-settings-page.png`) is built.
- **Hero / pricing / footer CTA buttons still open sign-up for signed-in users.** Could send them to `/dashboard` instead.
- **Visual check:** sections were checked with the type checker, lint and the server's HTML, never by screenshot. The owner has been checking the look in the browser.

- **Leftover email/password data:** only the unused `account.password` column remains. The unverified test user was deleted on 2026-12-21. The `verification` table is still used, for OAuth state.