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
- **Dashboard header** (`components/dashboard/dashboard-header.tsx`): page title, "Search or ask…" (⌘K placeholder), theme toggle, account menu. Used by the placeholder `/dashboard`.
- **Landing header when signed in** (`header-auth-actions.tsx`, client `useSession` so the page stays static): "Dashboard" button + account menu without "Manage account"; the mobile menu shows "Go to dashboard". Signed-in rendering not yet checked against a real session.

## Mobile tweaks requested

- Features and testimonials cards swipe sideways on mobile instead of stacking.

## Spacing tweaks requested

- How it works: `py-20` → `py-16` (−20%).
- Hero bottom padding: `pb-16` → `pb-13` (−20%).

## Next up

1. Connect Neon, apply the migration and test the auth flows end to end.
2. ⌘K command palette, then wire up "Search docs" and "Try the ⌘K search".
3. Dashboard (`ui-design/dashboard/`): home, chat, library, search, settings, billing, usage, admin pages. Probably an `app/(dashboard)/` route group using the shadcn `Sidebar`.
