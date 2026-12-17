# AGENTS.md: mentor_lagbe (Next.js 16 client)

## Commands
- `npm run dev` — start Next.js dev server (Turbopack).
- `npm run build` — production build.
- `npm run start` — run production server.
- `npm run lint` — run `eslint` (flat config in `eslint.config.mjs`, extends `eslint-config-next` core-web-vitals + TypeScript).
- No `test` script in `package.json`; there is no automated test suite.

## Architecture (read before adding features)
- App Router lives under `src/app/` (not `app/`). Route groups: `(marketing)`, `(dashboard)`; other areas: `payment/`, `profile/`, `api/`.
- `@/*` resolves to `./src/*` (`tsconfig.json`). Shared helpers are in `src/lib/`; shadcn UI primitives are in `src/components/ui/`.
- This repo is primarily a frontend. Most domain data comes from a separate backend API:
  - Base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`), used by `src/lib/action.ts`.
  - `src/lib/action.ts` is the central client API wrapper and attaches `Authorization: Bearer <jwt>` from better-auth (`src/lib/getTokenFormClient.ts`). Server-side token helper: `src/lib/getTokenFromServer.ts`.
  - Domain resources handled via that backend include users, mentor tuition posts, applications, bookmarks, payments, ratings, and stats.
- Next.js API routes in this repo are narrow: `src/app/api/auth/[...all]/route.ts` (better-auth handler), `src/app/api/checkout_sessions/route.ts` (Stripe checkout session), `src/app/api/upload/route.ts` (imgbb image upload).

## Auth & environment (better-auth)
- Server auth: `src/lib/auth.ts`; client: `src/lib/auth-client.ts`. Auth handler: `src/app/api/auth/[...all]/route.ts` (`toNextJsHandler(auth)`).
- Uses `mongodbAdapter` with `MONGODB_URI`; DB name is hardcoded to `mentor-lagbe` in `src/lib/db.ts`.
- better-auth JWT plugin is enabled. Session `cookieCache` is intentionally disabled so plan/premium changes are visible after payment.
- User extra fields: `role` (`student` | `tutor` | `mentor`, default `student`, client-settable on signup); `plan` and `premium` are server-only.
- Google social login is enabled only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- Env vars referenced in code: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_PRICE_PRO_MENTOR`, `STRIPE_PRICE_PRO_STUDENT`, `IMGBB_API_KEY`. `.env*` files are gitignored.

## Tooling quirks
- `next.config.ts`: `reactCompiler: true`; Turbopack rule maps `*.css` to `@tailwindcss/turbopack`; `images.remotePatterns` allows all `http`/`https` hosts.
- Tailwind CSS v4 (no `tailwind.config.*`). Styles enter through `src/app/globals.css` (see `components.json`). Prefer `@layer`/utility classes; do not rely on `@apply` in this setup.
- shadcn/ui config: `components.json` (`style: base-nova`, `rsc: true`, `iconLibrary: lucide`, aliases `@/components`, `@/lib`, `@/hooks`).
- ESLint global ignores (`eslint.config.mjs`): `.next/**`, `out/**`, `build/**`, `next-env.d.ts`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
