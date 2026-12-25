# Progress

## Landing page (`/`)

Built from `ui-design/landing/{light,dark}/N-*.png`, top to bottom:

| # | Mockup | Component | Status |
| --- | --- | --- | --- |
| 1 | header | `marketing/header/site-header.tsx`, `mobile-nav.tsx` | Done |
| 2 | hero (+ 2.1 right preview) | `marketing/hero/hero.tsx`, `hero-preview.tsx`, `marketing/trusted-by.tsx` | Done |
| 3 | how it works | `marketing/how-it-works.tsx` (`#how-it-works`) | Done |
| 4 | everything in one workspace | `marketing/features.tsx` (`#product`) | Done |
| 5 | privacy | `marketing/privacy.tsx` (`#security`) | Done |
| 6 | stats | `marketing/stats.tsx` | Done |
| 7 | testimonials | `marketing/testimonials.tsx` | Done |
| 8 | pricing | `marketing/pricing/*` + `config/pricing.ts` (`#pricing`) | Done |
| 9 | faqs | `marketing/faq.tsx` (`#faq`, with FAQPage JSON-LD) | Done |
| 10 | footer CTA | `marketing/footer-cta.tsx` | Done |
| 11 | footer | `marketing/site-footer.tsx` + `footerNav` in `config/site.ts` (rendered by the marketing layout) | Done |
| 12 | sign-in modal | `components/auth/` (auth dialog, sign-in view) | Done |
| 13 | sign-up modal | `components/auth/` (auth dialog, sign-up view) | Done |
| 14 | ⌘K command palette | n/a | To do (shadcn `Command` in a `Dialog`) |

All four header nav links (Product, How it works, Security, Pricing) now scroll to their sections.

## Commits on `main` (all pushed)

```
1f34a57 docs: add project context notes
c2aca6e feat: add footer cta section
955a1fb feat: add faq section
31ef8ec feat: add pricing section
b64335b style: format marketing components with prettier
59f7e33 feat: add testimonials section
4e0fbc6 feat: add stats section
5b7970a feat: add privacy section
4fba5de feat: add features section
1f14304 feat: add how it works section
e29ac45 feat: add landing hero section
c9a1cbe refactor: reorganize project structure
04251e2 chore: add shadcn agent skill
19d7adf feat: add landing page header with theme toggle and mobile nav
```

## Header details (changed after first build, at the owner's request)

- Nav links turn brand amber on hover (desktop and mobile).
- Theme toggle shows a pointer cursor.
- The mobile menu is a full-screen `Sheet` with a full-width "Search docs" button at the top, then the nav links, then "Sign in" and "Try Docsy free" side by side at the bottom.

## Authentication (Better Auth + Prisma on Neon)

- Google and GitHub sign-in only (email/password, verification, reset and Resend removed on 2026-12-21).
- One dialog (`components/auth/auth-dialog.tsx`) with sign-in and sign-up views, each showing "Continue with Google / GitHub". Every "Sign in", "Try Docsy free" and pricing button opens it through `AuthButton`.
- A placeholder protected `/dashboard`.
- First migration written offline: `prisma/migrations/20261220000000_init_auth`. **Not applied yet**: needs the real Neon URLs in `.env`, then `npm run db:deploy`.
- Checked: type-check, lint, `/dashboard` redirect, both OAuth starts reach Google/GitHub (Google with `prompt=select_account`), email endpoints rejected, dialog renders with only the provider buttons. Neon connected and migrated; GitHub and Google sign-ins have worked locally.
- **Account menu** (`components/auth/account-menu.tsx`, from `dashboard-header-account-menu.png`): avatar button opening name/email, "Manage account" (dashboard only) and "Sign out". `components/shared/user-avatar.tsx` shows the provider photo or initials on the amber gradient.
- **Dashboard header** (`components/dashboard/dashboard-header.tsx`): page title, "Search or ask…" (⌘K placeholder), theme toggle, account menu. Used by every dashboard page. Its sidebar toggle shows on mobile, and on desktop only after the sidebar is collapsed with ⌘B.
- **Landing header when signed in** (`header-auth-actions.tsx`, client `useSession` so the page stays static): "Dashboard" button + account menu without "Manage account"; the mobile menu shows "Go to dashboard". Signed-in rendering not yet checked against a real session.

## Dashboard shell and home (`/dashboard`)

Built from `ui-design/dashboard/{light,dark}/dashboard-{header,sidebar,home}.png` and `dashboard-account-menu.png`. Not yet checked in a browser.

- **Layout** `app/(dashboard)/dashboard/layout.tsx`: `requireSession`, shadcn `SidebarProvider` (16.5rem wide, open state from the `sidebar_state` cookie) + `SidebarInset`. Pages render their own `DashboardHeader`.
- **Sidebar** `components/dashboard/sidebar/`: `app-sidebar.tsx` (logo → `/dashboard`, "New chat", workspace label), `nav-main.tsx` (client: active link from the path, counts, "Manage" group, closes the mobile sheet on navigation), `nav-user.tsx` (user + plan; menu with Account, Billing, Sign out).
- **Home** `components/dashboard/home/`: greeting (by the browser's clock), quick actions, stat cards (questions bar uses `Progress` in brand amber), recent chats and recent documents (`Item` rows in `list-section.tsx`).
- Routes and nav items live in `config/dashboard.ts` (`dashboardPaths`, `dashboardNav`). Numbers come from `lib/dashboard/placeholder-data.ts`. Formatting helpers are in `lib/format.ts`.
- Sign-out logic moved into `components/auth/use-sign-out.ts`, shared by both account menus.

## Organizations and onboarding (`/onboarding`)

Built from `dashboard-organisation.png` and `dashboard-organisation-loading-state.png`. Not yet checked in a browser.

- Better Auth **`organization` plugin** (server + `organizationClient`). Schema regenerated; migration `prisma/migrations/20261221000000_add_organizations` (adds `session.activeOrganizationId` and the `organization`, `member`, `invitation` tables). Applied to the database in `.env` (checked 2026-12-25).
- **Forced onboarding:** `requireOrganization()` (`lib/auth/organization.ts`) guards the dashboard layout and pages. Signed-in users with no membership are sent to `/onboarding`, and `/onboarding` sends users who already have one back to `/dashboard`. Both paths are in the proxy matcher.
- **Form** (`components/onboarding/organization-form.tsx`): "Organization name" field, Continue disabled until the name is valid, server-side validation in `app/(dashboard)/onboarding/actions.ts`. While the action runs, "Setting up {name}…" (`organization-setup-loader.tsx`) replaces the form until the dashboard loads.
- The action creates the organization (creator = `owner`, random-suffixed slug), sets it active (which refreshes the cookie cache), then redirects to `/dashboard`. It refuses to create a second organization.
- New sessions start in the user's oldest organization (`databaseHooks.session.create.before`).
- The sidebar shows the real organization name. `getWorkspace` was removed from the placeholder data.

## Settings (`/dashboard/settings`, `/billing`, `/danger-zone`)

Built from `dashboard-settings-page.png`, `dashboard-billing-page.png` and `dashboard-danger-zone.png`. Not yet checked in a browser.

- `app/(dashboard)/dashboard/settings/layout.tsx`: header, "Settings" heading, tab bar (`settings-nav.tsx`: a nav of links with `aria-current`, styled like the shadcn tab list). One route per tab; `settingsTabs` in `config/dashboard.ts`.
- **Profile** (`profile-form.tsx`): full name (Better Auth `updateUser`) and organization name (`updateOrganization`, owners and admins only; read-only for members), email read-only. Cancel/Save are enabled only when something changed. "Remove" photo works; "Upload new" is disabled (no file storage yet).
- **Sign-in methods** (`sign-in-methods.tsx`) replaces the mockup's "Password / Managed by Clerk" card: Docsy has no passwords. Shows Google/GitHub as Connected, or Connect (`authClient.linkSocial`).
- **Billing** (`settings/billing/`): plan banner (price from `config/pricing.ts`), payment method, invoices table. Data from `getBillingDetails()` (placeholder). "Change plan" and "Upgrade" link to `/#pricing`; "Update" and "Download" are disabled.
- **Danger zone** (`settings/danger-zone/`): Delete account works. It opens a dialog where the user types their email, then calls Better Auth `deleteUser` (enabled in `lib/auth/index.ts`). Organizations where they are the only member are deleted too. Deletion is refused if they are the last owner of an organization that others still use. "Clear history" and "Clear library" are disabled until chats and documents are stored.
- Server actions: `app/(dashboard)/dashboard/settings/actions.ts`. Shared rules: `lib/profile-name.ts`, `canManageOrganization()`.
- `dashboardPaths.billing` is now `/dashboard/settings/billing` (sidebar menu and home "Manage" badge point there).

## Members, invites and staff console (2026-12-25)

Replaces the mockups' single "Admin" page, which mixed customer and app-wide controls.

- **Members** (`/dashboard/members`, sidebar "Manage" group): everyone in the organization sees the list; owners and admins invite, change roles, remove people and cancel invites. Actions in `members/actions.ts`; Better Auth enforces the same rules again. Role rules shared with the client: `lib/organization-roles.ts`.
- **Invites** (`/invite/<id>`): the inviter copies a link (no email sending). It lasts 7 days and works only for the invited, verified email. New users skip onboarding and join directly.
- **Organization switcher** (`sidebar/workspace-label.tsx`): appears once someone belongs to two or more organizations.
- **Staff console** (`/admin`, route group `(staff)`): overview counts and a searchable, read-only user list, from real data. Guard: `requireStaff()` (`lib/auth/staff.ts`), 404 for everyone else.
- Migration `20261225000000_add_staff` (one new `staff` table): applied. Apply it before deploying elsewhere: the dashboard header reads the table.
- Staff see a "Staff console" link in the dashboard header's account menu (`isStaffUser()`). The console header has a "Back to dashboard" button.
- Checked against a throwaway local database, by HTTP and in headless Chrome: staff access per role, cross-organization attempts, invite, accept, role change, removal, switching.

## Loading states (2026-12-25)

`components/shared/page-loader.tsx` (amber spinner, fades in after 150 ms) is used by `loading.tsx` files in `(dashboard)`, `dashboard`, `settings`, `(staff)` and `admin`. A `loading.tsx` doesn't cover the layout in its own folder, so the ones in the route groups cover the layouts' access checks.

## Library and uploads (`/dashboard/library`, 2026-12-25)

Built from `dashboard-library-page.png`, `chat-main.png` (drop area) and `upload-doc__hover-state.png`.

- **Page:** status tabs with counts, filter-as-you-type, 10 per page, all held in the URL. Row menu: Open (types browsers can show), Download, Delete.
- **Upload dialog** opens from the library and the home page. `UploadProvider` (dashboard layout) owns the uploads: 3 at a time, with progress and retry, and they continue when the dialog closes or the page changes.
- **Upload flow:** `startUpload` (creates an `uploading` row, signs a form for one key, type and exact size) → the browser posts to storage → `finishUpload` (checks the file arrived, sets `queued`). Code: `library/actions.ts`, `lib/storage.ts`, `lib/documents/`.
- **Files open through `/api/documents/<id>/file`**, which checks membership and redirects to a 5-minute signed URL.
- "Clear library" works. Deleting an organization or account deletes its files too. Home, sidebar and danger zone use real document counts.
- Migration `20261225120000_add_documents`: applied to the database in `.env` (checked 2026-12-25). Every dashboard page queries the table, so apply it before deploying elsewhere.
- Checked in headless Chrome against a throwaway Postgres and a local S3 stand-in that enforces the signed policy. The storage code (signed upload, size limit, download, delete) was also checked against the real Neon bucket, and the owner confirmed a browser upload to it.

## Document indexing (2026-12-25)

Uploaded files become searchable passages: file → text → chunks → vectors in Postgres (pgvector).

- **Runs after the response** (`after()` in `finishUpload`), inside the dashboard's functions (`maxDuration = 300` in the dashboard layout). Code: `lib/documents/indexing.ts`, `extract.ts`, `chunk.ts`, `lib/ai/embeddings.ts`.
- **Text:** `unpdf` for PDFs (per page), `officeparser` for Word, slides, spreadsheets, RTF and OpenDocument. Chunks are up to 1,800 characters and never span two pages, slides or sheets, so each can be cited.
- **Recovery:** if the embedding service is down, documents go back to "Queued" with a reason and are retried every 5 minutes while someone has the library open (`IndexingWatcher`). Runs that were cut off restart after 10 minutes, up to 3 times. Failed documents show why and have "Index again".
- Migration `20261225180000_add_document_chunks` (turns on the `vector` extension): applied to the Neon database in `.env`.
- Checked in headless Chrome with a throwaway Postgres + pgvector and a fake embeddings API. The embedding code was also run against the real paid model with made-up text (70 passages in about 3 seconds). The owner confirmed real uploads are indexed in the running app.
- **Not built:** scans and images (they fail with "can't be read yet").

## Search and chat (2026-12-25)

Built from `chat-main.png`, `chat-page-chat.png`, `chat-sidebar.png`, `choose-from-library-modal.png` and `dashboard-search-page.png`. The chats list has no mockup.

- **Retrieval** (`lib/documents/search.ts`): search by meaning (pgvector) and by words (Postgres full text), merged by rank, always limited to the organization. Used by both pages.
- **Search page** (`/dashboard/search?q=`): passages with the query's words highlighted (`lib/documents/snippet.ts`), linking to the PDF page. "Ask Docsy" opens a new chat with the question and documents filled in.
- **Chat flow:** `createChat` saves the chat and its first question → the chat page sees an unanswered question and calls `POST /api/chats/<id>/answer` → the answer streams as JSON lines (`AnswerEvent`) and is saved with its citations, even if the page is closed. An unanswered question is asked again on the next visit.
- **What the model sees** (`lib/chat/answer.ts`): the chosen documents whole when they're 40 passages or fewer (about 40 pages), otherwise the 14 best passages. Plus the last 6 messages.
- **Citations** are renumbered from 1 in the order they appear, and invented numbers are dropped (`lib/chat/citations.ts`, shared by server and browser). The cited passage is copied to `chat_citation` and disappears with its document.
- Also connected: chats in the sidebar and on the home page, questions this month, "Clear history", and the header's search box (a link to the search page).
- Migration `20261225220000_add_chats`: applied to the Neon database in `.env`. Every dashboard page reads the new tables, so apply it before deploying elsewhere.
- Checked in headless Chrome on a production build with a throwaway Postgres, real embeddings and a stand-in chat model. Answers were also checked from the real free models with made-up documents: accurate and cited in English, clumsy in German, 10 to 24 seconds before the first words. The owner confirmed chat works in the running app.

## Billing with Stripe (2026-12-25)

Paid plans are real: subscribe through Stripe Checkout, everything else in Stripe's customer portal.

- **Constants:** `config/stripe.ts` (product ids, price lookup keys, webhook events). `npm run stripe:setup` creates the products, prices and portal settings from `config/pricing.ts`; safe to run again.
- **Billing page:** real plan, card and invoices. "Change plan" opens a dialog with every plan, monthly or annual. Owners and admins only; members see just the plan.
- **Registering a plan:** the webhook (`/api/stripe/webhook`) copies the subscription into `organization_billing` through `lib/billing/sync.ts`. `/dashboard/settings/billing/return` does the same when someone comes back from Stripe.
- **The plan everywhere else** comes from `getOrganizationPlan()` (`lib/billing/plan.ts`); `lib/dashboard/placeholder-data.ts` is gone.
- Deleting an account or organization cancels its subscription first.
- Migration `20261225230000_add_billing`: applied to the Neon database in `.env`. Every dashboard page reads the table, so apply it before deploying elsewhere.
- Checked in headless Chrome with a throwaway Postgres and a local stand-in for Stripe, with requests validated by Stripe's `stripe-mock`: checkout, upgrade, cancel, failed and delayed payments, roles, Stripe being down, account deletion, simultaneous webhooks. The owner then paid for Pro monthly in the real Stripe sandbox: subscription, $19 invoice and saved plan match, and so does a cancellation at period end. Upgrades haven't been tried there yet.
- Local webhooks: keep `npm run stripe:listen` running (needs the Stripe CLI).

## Profile photos (2026-12-25)

- **Upload new / Remove work** (`components/dashboard/settings/avatar-field.tsx`). The browser crops the photo to 512 px and sends it to a server action, which checks and redraws it as WebP with `sharp` (`lib/avatar-storage.ts`). Rules: `lib/avatar.ts`.
- Photos are in the private bucket under `avatars/<user id>/`, served to signed-in people by `/api/avatars/<user id>/<file>`. Old ones are deleted on replace, remove and account deletion.
- **Fixed: changes to the name or photo didn't show until a reload.** `getSession()` now reads cookies through `cookies()`, which includes those a server action has just set; `headers()` doesn't.
- Checked in headless Chrome with a throwaway Postgres and S3 stand-in. Storing, reading and deleting were also checked against the real Neon bucket.

## Plan limits (2026-12-26)

- **Enforced on the server** (`lib/billing/usage.ts`), from `documentLimit` and `questionLimit` in `config/pricing.ts`: Free 5 documents and 5 questions a month, Pro 50 questions, Business unlimited.
- **Questions** go through `saveQuestion()`, which counts and saves in one transaction. Use it for any new way of asking.
- **Documents** are checked in `startUpload`, then again under a lock in `finishUpload` (`addToLibrary()`), because several upload at once.
- `PlanLimitNotice` shows in the chats and the upload dialog once a limit is reached, with an upgrade link for owners and admins.
- Migration `20261226000000_add_question_usage` (counts existing questions too): applied to the Neon database in `.env`. The home and chat pages read it, so apply it before deploying elsewhere.
- Checked in headless Chrome with a throwaway Postgres and S3 stand-in: 12 simultaneous questions, 8 simultaneous uploads, every plan, clearing chats, retries, a new month.

## Mobile tweaks requested

- Features and testimonials cards swipe sideways on mobile instead of stacking.

## Spacing tweaks requested

- How it works: `py-20` → `py-16` (−20%).
- Hero bottom padding: `pb-16` → `pb-13` (−20%).

## Next up

1. Connect Neon, apply the migration and test the auth flows end to end.
2. ⌘K command palette, then wire up "Search docs" and "Try the ⌘K search".
3. The usage page, the last one linked from the sidebar.
4. Test onboarding end to end.
5. OCR for scanned PDFs and images.
