# Workflow

## How the owner works

- Builds one mockup section at a time from `ui-design/`, checking both the light and dark versions.
- Wants files organised by best practice and shadcn components used wherever they fit (load the shadcn skill).
- Asks to "commit and push" separately after reviewing; don't commit unprompted.

## Git

- Commit straight to `main` and push to `origin` (GitHub `Devblaise/Docsy`).
- **Conventional commit prefixes:** `feat:`, `refactor:`, `style:`, `chore:`, with a short bullet list in the body.
- **Never add a `Co-Authored-By: Claude` line.**
- Stage only the files for the piece of work. Keep formatting-only changes in their own `style:` commit.

## Verifying changes

- Run `npx tsc --noEmit` and `npx eslint <paths>`.
- The owner usually has `next dev` running on `localhost:3000`; `curl` it to confirm the new section renders.
- **Never run `next build` while the owner's `next dev` is running.** Both write to `.next`, and it caused a 500 error ("Could not find the module … in the React Client Manifest"). The fix is to stop dev, `rm -rf .next`, then restart.
- After moving files, the dev server may need a restart for the same reason.

## Database and auth

- `npm run db:migrate` (dev, creates migrations), `npm run db:deploy` (apply), `npm run db:studio`.
- After changing Better Auth plugins, regenerate the schema: `npx auth@latest generate --config lib/auth/index.ts --output prisma/schema.prisma`. The CLI can't load files that import `server-only`: remove those imports from `lib/auth/index.ts`, `lib/db.ts` and `lib/email.ts` for the run and put them back, and give it any `DATABASE_URL`.
- Test a migration on a Neon branch of production before `db:deploy` to production (Neon skill). Migrations always run on `DATABASE_URL_UNPOOLED`.
- Destructive Prisma commands (`migrate reset`, `db push --force-reset` / `--accept-data-loss`) need the owner's explicit consent each time.
