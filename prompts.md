# Prompt Log

## Prompt
```
You are building a Prompt Library web app.

GOAL
A web app where anyone can browse/search PUBLIC prompts without logging in. Logged-in users can create prompts, set them PUBLIC or PRIVATE, rate prompts (1–5 with half-stars), and comment (nested). Private prompts are visible only to the owner in /me.

STACK
- Next.js App Router + TypeScript
- React Server Components by default; client components only when needed
- Tailwind + shadcn/ui
- Postgres + Prisma
- NextAuth (DIY) with PrismaAdapter
- zod for validation
- Markdown rendering: react-markdown + remark-gfm (support code blocks)

LOCAL DEV
- Postgres runs locally via docker-compose
- Prisma connects via DATABASE_URL

DEPLOYMENT (self-host)
- App runs in Docker
- docker-compose orchestrates: app + postgres + caddy
- GitHub Actions builds a Docker image and pushes to GHCR, then deploys to server via SSH running docker compose pull/up.
- Use Caddy as reverse proxy with automatic TLS (assume domain already points to server).
- Provide example Caddyfile and docker-compose for production.

AUTH
- NextAuth with GitHub provider only for MVP.
- Later add email magic link (not now).
- Hardcode one admin user (me) by GitHub email set via env ADMIN_EMAIL.
- Anonymous users cannot rate or comment.

PRODUCT RULES
- Prompt visibility: PUBLIC | PRIVATE
  - PUBLIC: readable by anyone
  - PRIVATE: readable only by owner
- Prompts editable; no version history. When edited, set editedAt and show “Edited”.
- Prompt content: Markdown body with code blocks.
- Prompt format future-proofing:
  - promptType: "single" | "chat" (MVP uses "single")
  - optional messages JSON for "chat" type (can be nullable now)
- Ratings:
  - 1–5 with 0.5 steps
  - Store as integer ratingHalf (2..10)
  - One rating per user per prompt; updates allowed
  - Maintain aggregate PromptStats for sorting (avgRatingHalf int, ratingCount int)
- Comments:
  - nested replies via adjacency list (parentId)
  - enforce max depth = 6
  - soft delete recommended (deletedAt)
- Tags:
  - users can create tags (freeform)
  - attach tags to prompts (many-to-many)
  - admin moderation later (not in MVP UI)
- Reports:
  - logged-in users can report a prompt or comment
  - admin delete later (basic storage now)

ENGINEERING REQUIREMENTS
- Use route handlers for API (app/api/**) with zod validation.
- Centralize auth + ownership checks in helper functions.
- Use cursor pagination for prompt lists.
- Do not use pseudocode. Provide file-by-file code with paths.
- Ensure code compiles and `npm run build` passes.
- Keep UI minimal but clean; include loading + error states.

PAGES
- /            Explore: list/search/filter PUBLIC prompts
- /prompts/[id] Prompt detail: markdown render + rating widget + comments thread
- /submit      Create prompt (auth required)
- /me          My prompts (auth required; includes PRIVATE)
- /prompts/[id]/edit  Edit prompt (auth + owner)

FILTERS/SORT
- Filters: q (text), tag, modelProvider, modelType, modelName/version (optional)
- Sort: newest, top (all-time), top (last 7 days if easy; otherwise later)

SELF-HOST OUTPUTS REQUIRED
- docker-compose.dev.yml (local postgres)
- docker-compose.yml for production (app+postgres+caddy)
- Caddyfile example
- GitHub Actions workflow to build/push GHCR and deploy via SSH
- Environment variable docs in README

DEFAULTS
- Package manager: pnpm (if possible). If not, use npm.
- Node 20 LTS
```

## Notes
- Prompt was comprehensive and actionable; no ambiguity on stack or features, which made implementation straightforward.
- Explicit instructions around ratings (half-steps), comments depth, and private prompts helped avoid rework—worth keeping.
- Deployment requirements (Docker/Caddy/GitHub Actions) were clear; consider adding target GHCR namespace/domain next time to reduce assumptions.
- Mentioned pnpm “if possible” but environment lacked pnpm via Volta; noted fallback to npm—might clarify whether installing pnpm is acceptable.
- Future prompt iterations could include acceptance criteria for UI polish/tests if that becomes important, but current scope was achievable.
- Next collaboration phase: focus on deployment hardening—confirm GH Actions workflow publishes Docker images on main, plan VPS SSH deploy sequence, and update docs (README/CONTEXT) with first-run + infra steps so production rollout is smooth.
