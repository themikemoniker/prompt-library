# Prompt Library – Project Snapshot

## Goals & Requirements
- Public prompt discovery (search/filter) without auth.
- Authenticated GitHub users can create/edit prompts (public/private), rate (0.5 steps), and comment (nested depth ≤6).
- Ratings stored as `ratingHalf` (2–10) with aggregated `PromptStats` (overall + last 7d) for sorting.
- Comments support soft delete + reporting. Prompts/comments can be reported by logged-in users.
- Tags are free-form, many-to-many.
- Stack: Next.js App Router (TS, RSC default), Tailwind + shadcn/ui, Prisma + Postgres, NextAuth (GitHub only for now), zod validation, react-markdown + remark-gfm.
- Self-host via Docker Compose (app + Postgres + Caddy). CI/CD with GitHub Actions pushing to GHCR and deploying via SSH. Provide docker-compose dev/prod, Caddyfile, README env docs.

## Current State
- Bootstrapped Next.js app with Tailwind, shadcn-styled components, utility helpers, and tsconfig adjustments.
- Prisma schema models users, prompts, stats, ratings, comments, tags, reports; seed script + helpers for tag upserts, stats refresh, cursor pagination (`src/lib/prompt-service.ts`, `src/lib/comment-service.ts`, etc.).
- NextAuth wired with PrismaAdapter, admin email elevation, session role propagation. Auth handlers exposed under `app/api/auth/[...nextauth]`.
- API route handlers for prompts list/create/update, ratings upsert, comments create/delete, and reporting endpoints (prompt/comment) with zod-powered validation + ownership checks.
- UI pages:
  - `/`: Explore filters + feed with client-side “load more”.
  - `/prompts/[id]`: Markdown render, metadata, rating widget, report button, comment thread.
  - `/submit`, `/prompts/[id]/edit`, `/me`, global `SiteHeader` + session provider.
- shadcn components (button, inputs, cards, etc.) plus Markdown renderer, rating widgets, comment form/thread.
- Deployment assets: `Dockerfile` (standalone output), `docker-compose.dev.yml`, `docker-compose.yml` (app/db/caddy), `Caddyfile`, GitHub Actions workflow (build+push image, SSH deploy), and detailed README with env table + workflow instructions.
- `.env.example` with required vars. `next.config.ts` set to standalone + avatar host. Tailwind config includes animate + typography plugins.
- `npm run lint` and `npm run build` pass when env vars (GITHUB_ID/SECRET, NEXTAUTH_SECRET, ADMIN_EMAIL) are provided.

## Outstanding / Future Tasks
- Provide real env values (`.env.local`, `.env.production`) before running dev/deploy.
- Customize GHCR image name (`APP_IMAGE`) and server path inside docker-compose + workflow.
- Run `docker compose -f docker-compose.dev.yml up -d` and `npm run prisma:migrate` before first dev session.
- Any additional features/tests not yet covered (e.g., admin moderation UI, email login) remain future work.
- CI/CD next steps: current workflow (`.github/workflows/deploy.yml`) already builds/pushes GHCR images. Next session should focus on tailoring tags/namespaces, wiring VPS SSH secrets, and documenting the deployment sequence (docker compose pull/up on the server, Caddy + domain setup).
