# Decisions and open items

## Decisions made

- **Brand colour token.** One `--brand` CSS variable (amber-500 light, amber-400 dark) exposed as the Tailwind colour `brand`. Use it for every amber accent instead of raw `amber-*` classes. Exception: the logo mark's middle bar uses `bg-amber-400` in both themes, as in the mockups.
- **Tab icon** is `DocsyMark` redrawn in `app/icon.svg` (follows the browser's light or dark mode), with `app/favicon.ico` and `app/apple-icon.png` as fixed versions. If the mark changes, update all three.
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

- **Greeting uses the visitor's clock.** The server doesn't know their time zone, so it renders "Welcome back" and the browser swaps in "Good morning/afternoon/evening" (`useSyncExternalStore`, no hydration mismatch). The text changes once on load.
- **Sidebar collapses on desktop with ⌘B** (shadcn default). The header's toggle appears only when it's collapsed, so the desktop view matches the mockup.
- **One sign-out hook** (`components/auth/use-sign-out.ts`) for the header and sidebar menus.

- **Workspaces are Better Auth organizations** (plugin defaults: roles owner/admin/member, creator is owner). No organization means no dashboard. Membership is checked in the database on every page (`getActiveOrganization`), not only via the session's `activeOrganizationId`, because the cookie cache can be up to 5 minutes stale.
- **Org slugs** are `slugified-name-<6 random chars>`, so two "Acme" organizations don't collide and no lookup is needed.
- **Onboarding header** shows "Welcome", theme toggle and account menu (no search, no "Manage account"), as in the loading mockup. The form mockup shows "Home" plus search, but search has nothing to work on before an organization exists.
- **Name rules** (2–64 characters, whitespace collapsed) live in `lib/organization-name.ts`, shared by the form and the server action.

- **Settings tabs are links, not `Tabs`.** Each tab is its own route, so it can be linked and bookmarked (the account menus link straight to Billing and Settings). ARIA tab roles are for panels on one page.
- **No "Password" card.** The mockup's "Managed by Clerk / Change password" doesn't apply (Better Auth, OAuth only). A "Sign-in methods" card replaces it.
- **Account deletion needs a fresh session.** Without passwords, Better Auth requires signing in within the last day (`session.freshAge`); otherwise the dialog asks the user to sign in again. No email confirmation (no email sending).
- **Deleting an account deletes organizations where the user is the only member**, and is refused while they're the last owner of an organization others still use (`deleteOrganizationsOwnedBy` in `lib/auth/index.ts`).
- **Solid red "Delete account" and red outline buttons** override the shadcn destructive variant (a soft tint) to match the mockup, like the footer CTA exception.

- **Only owners and admins can clear the organization's library** (owner decision, 2026-12-21). The library is shared, so members don't see the "Clear all documents" row. The server action that does the clearing must check `canManageOrganization()` again when it's built.

- **Customer admin and staff admin are separate** (owner decision, 2026-12-25). Organization roles (owner/admin/member) only ever apply inside that organization. App-wide access comes from the `staff` table, which no web page or auth endpoint can write: use `npm run staff -- list | add <email> | remove <email>` with the database credentials. A separate table, not a role on `user`, so it can't be confused with the organization "admin" role.
- **`requireStaff()` skips the session cookie cache**, so removing staff access or signing out applies at once. Call it in every `/admin` page and action, not only the layout.
- **The mockups' "Add user", temporary passwords and "Send password reset" are dropped**: sign-in is Google/GitHub only. Invite links replace them.

- **Loading screens make guarded pages start with HTTP 200.** Next streams the spinner first, so non-staff at `/admin` still see the "not found" page, but the status code can be 200. No console content is sent. Redirects also happen after the spinner starts.

- **File storage is Neon Object Storage through the plain S3 API** (`@aws-sdk/client-s3`): already on Neon, and it can move to R2 or S3 by changing env vars. Variables are named `STORAGE_*` because Vercel reserves `AWS_*`.
- **Uploads go straight from the browser to storage** with a signed form, because Vercel functions cap request bodies at 4.5 MB. Object keys use ids only, never the file name.
- **Every member can upload and read; members delete only their own uploads**, owners and admins delete anything (owner decision, 2026-12-25).
- **Files are deleted before their rows**, so a storage failure leaves something to retry instead of an orphaned file.
- **"Queued" documents count under the "Indexing" tab.**
- **Paid embedding model** (owner decision, 2026-12-25): `nvidia/nemotron-3.5-embed-1b` through OpenRouter, about $0.015 per 1M tokens. It is the default in code, and only providers that keep nothing and do not train on the text are allowed. The free version (`:free`) was down that day; its provider also logs the text, so use it with sample files only. It is the same model, so switching needs no re-indexing.
- **Free chat models for now** (owner decision, 2026-12-25): `z-ai/glm-5.3:free`, then `recursive/flint-v1.1:free` when that's busy, which it was all day. OpenRouter only sends to providers that don't train on the text, but Flint's may keep it. **Before real customers, switch to a paid model** with `OPENROUTER_CHAT_MODELS`: the code then also requires that nothing is kept. Free models share a limit of 20 requests a minute and 1,000 a day across all users.
- **Chats are private** to the person who started them, even from owners and admins (owner decision, 2026-12-25).
- **No "97% match" on search results.** The model's scores aren't percentages: a perfect answer scores about 0.5, so the numbers would mislead.
- **No Contracts / Financials scopes on the search page:** documents don't have categories.
- **The sidebar keeps its full menu on chat pages**, with recent chats added. The mockup shows only Home and recent chats.
- **Answers never show images, HTML or links** from the model, since it reads files that may contain planted instructions.
- **10 questions a minute per person**, so nobody uses up the shared limit.
- **Vectors are cut to 1,024 numbers** (the model returns 2,048 and supports this). Each document records its model, because vectors from different models can't be compared.
- **No vector index yet:** searches are limited to one organization, where an exact scan is fast enough. Add one when libraries grow large.
- **.doc, .ppt and .xls are refused** with advice to save as the newer format: there is no good reader for them.
- **Unfinished uploads** are hidden, and removed after a day when someone in the organization next uploads.

- **Profile photos stay in the private bucket** behind a sign-in check, so no public bucket is needed. SVG is refused because it can contain scripts.
- **Questions are counted in their own table** (`question_usage`), per organization and calendar month in UTC, so deleting chats doesn't give any back. Retrying an unanswered question is free. Upgrading keeps the month's count.
- **Going down to Free deletes nothing:** documents over the limit stay usable, but no more can be added until there's room.
- **Plans belong to the organization**, not the person. Owners and admins manage billing.
- **Stripe is the source of truth.** Every webhook re-reads the subscription instead of trusting the event, so late or repeated events do no harm. Cards and invoices are never stored.
- **A subscription's plan is read from its Stripe product**, so changing prices doesn't affect existing subscribers. Price ids are found by lookup key, not env vars.
- **A failed renewal keeps the plan** while Stripe retries the card (`past_due`). A plan doesn't start until its first payment has arrived.
- **Plan changes apply at once**, with the difference charged or credited. Canceling keeps the plan until the period ends.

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
- **Hero / pricing / footer CTA buttons still open sign-up for signed-in users.** Could send them to `/dashboard` instead.
- **Dashboard link that 404s for now:** Usage.
- **Storage setup for production:** local is done (bucket `document-store`). Set `STORAGE_*` per Vercel environment too. `neon env pull` writes `AWS_*` names, which the app ignores: rename them (see `.env.example`).
- **Upload limits:** 50 MB per file, about 1,500 pages of text, and 17 extensions (`lib/documents/file-types.ts`), while the marketing copy says "40+ formats". There's no per-user upload rate limit yet.
- **Invitations** are shared as links. To email them, add a provider and `sendInvitationEmail` in `lib/auth/index.ts`.
- **Members can't leave an organization themselves** yet; an owner or admin removes them.
- **Staff console still to build:** suspending users, plans and usage per user, security settings (maintenance mode, sign-ups) and logs. Add an audit log with the first action that changes an account.
- **Stripe before launch:** live keys, `npm run stripe:setup -- --live`, and a webhook endpoint with the events in `config/stripe.ts`. Decide what refunds, disputes and fraud warnings should do to a plan (not handled), what happens when all card retries fail (Stripe's billing settings), and whether to collect tax (Stripe Tax is off).
- **"Manage account" (header menu)** now resolves: `/dashboard/settings` exists.
- **Visual check:** sections were checked with the type checker, lint and the server's HTML, never by screenshot. The owner has been checking the look in the browser.

- **Leftover email/password data:** only the unused `account.password` column remains. The unverified test user was deleted on 2026-12-21. The `verification` table is still used, for OAuth state.