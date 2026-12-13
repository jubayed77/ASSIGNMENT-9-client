# AGENTS.md: mentor_lagbe (Next.js 16)

## Commands

| Action | Command |
|--------|---------|
| Start dev server | `npm run dev` |
| Build for production | `npm run build` |
| Run production server | `npm run start` |
| Lint code | `npm run lint` |

> **Note**: No `test` script is defined in `package.json`. There is no test suite to run.

## Project structure

- **App router** (Next.js 16, `app/` directory)
- **TypeScript** with path alias `@/` → `./src/*` (tsconfig.json)
- **Tailwind CSS v4** — config via `components.json`, globals at `src/app/globals.css`
- **shadcn-ui** components at `src/components/ui/`, schema in `components.json`
- **React Compiler** enabled in `next.config.ts` (`reactCompiler: true`)
- **better-auth** v1.7.30 for authentication

## Key quirks

- `npm run dev` launches **Turbopack** (not a webpack dev server). Do not assume default Next.js dev behavior.
- Tailwind CSS v4: `@apply` directives **do not work** — use `@layer` or write utility classes directly. The config is consumed via `components.json` rather than a `tailwind.config.js`.
- `next/font` automatically optimizes and inlines the **Geist** font. No manual font loading needed.
- Path alias: `@/...` resolves under `src/`. Verify with `tsconfig.json` paths if imports fail.
- `eslint.config.mjs` global ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`. Do not move linted files into these directories.

## Authentication (better-auth)

This project uses **better-auth** (`^1.7.30`) for auth. If you need to add or modify auth flows:

- Check for any environment variables required by better-auth (typically `AUTH_*` vars).
- The auth setup is not immediately obvious from the codebase — inspect `src/lib/` and any route handlers for the patterns used.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
