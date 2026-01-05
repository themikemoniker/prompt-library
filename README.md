# Prompt Library

Prompt Library is a self-hosted catalog where anyone can browse public prompts and authenticated builders can create, edit, rate, and discuss prompts with nested comments.

## Tech Stack

- Next.js App Router (React Server Components) + TypeScript
- Tailwind CSS + shadcn/ui components
- Prisma ORM + PostgreSQL
- NextAuth (GitHub provider) with Prisma adapter
- react-markdown + remark-gfm for prompt rendering

## Features

- Public explore page with search, filters, and cursor-based pagination
- Prompt detail page with markdown content, rating widget (half-stars), and nested comments (depth 6)
- Authenticated flows: submit prompt, edit prompt, personal `/me` dashboard (private prompts stay private)
- Ratings aggregate into `PromptStats` for newest/top/top (7d) lists
- Tag management with free-form creation
- Prompt/comment reporting endpoints (admin moderation ready)
- Dockerized production stack (app + Postgres + Caddy) with GitHub Actions deployment workflow

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and update secrets (`NEXTAUTH_SECRET`, GitHub OAuth app keys, etc.).
3. Start Postgres via Docker:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```
4. Apply Prisma migrations (edit schema first if needed):
   ```bash
   npm run prisma:migrate
   ```
5. Optionally seed demo content:
   ```bash
   npm run prisma:seed
   ```
6. Launch the dev server:
   ```bash
   npm run dev
   ```

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Next.js development server (http://localhost:3000) |
| `npm run build` | Production build |
| `npm run start` | Start built app |
| `npm run lint` | ESLint via `next lint` |
| `npm run prisma:generate` | Re-generate Prisma client |
| `npm run prisma:migrate` | Create/apply migrations locally |
| `npm run prisma:seed` | Seed database (uses `prisma/seed.ts`) |
| `npm run prisma:studio` | Prisma Studio UI |

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (`postgresql://user:pass@host:5432/db?schema=public`) |
| `NEXTAUTH_URL` | Base URL of the app (e.g., `http://localhost:3000` or production domain) |
| `NEXTAUTH_SECRET` | Secret for NextAuth session encryption |
| `GITHUB_ID` / `GITHUB_SECRET` | OAuth credentials from GitHub |
| `ADMIN_EMAIL` | Email granted admin role (used for moderation pipeline) |

Copy `.env.example` -> `.env.local` for dev and `.env.production` for deployment.

## Docker & Deployment

### Development Postgres

- `docker-compose.dev.yml` spins up a single Postgres 16 container exposed on `5432` with persistent volume `pgdata`.

### Production Stack

- `docker-compose.yml` defines:
  - `app`: Next.js container (image `ghcr.io/your-org/prompt-library:latest` — replace `your-org`).
  - `db`: Postgres 16 with volume `prod-db`.
  - `caddy`: TLS termination + reverse proxy using the provided `Caddyfile`.
- Expected directory on the server (`/opt/prompt-library` in the workflow) should contain `docker-compose.yml`, `Caddyfile`, and `.env.production`.
- `.env.production` must include app secrets plus `DATABASE_URL` that points at the bundled Postgres service (`postgresql://postgres:postgres@db:5432/prompt_library?schema=public`). Set `APP_IMAGE` in `.env.production` if you publish the image under a different namespace/tag.

### Dockerfile

The multi-stage `Dockerfile` builds a standalone Next.js app (Node 20 on Alpine) and runs `node server.js` from the standalone output. `next.config.ts` enables `output: "standalone"` to minimize runtime dependencies.

### Caddyfile

Example reverse proxy (replace `prompt.example.com` and `admin@example.com`):

```caddy
{
  email admin@example.com
}

prompt.example.com {
  encode gzip
  reverse_proxy app:3000
}
```

### GitHub Actions Workflow

`.github/workflows/deploy.yml` builds, lints, and deploys:

1. Installs deps, runs `npm run lint` and `npm run build`.
2. Builds/pushes the Docker image to GHCR (`ghcr.io/<owner>/prompt-library`).
3. SSHes into the server and runs `docker compose pull app && docker compose up -d app`.

#### Required GitHub Secrets

- `SSH_HOST`, `SSH_USER`, `SSH_KEY`, `SSH_PORT` (for `appleboy/ssh-action`)
- The default `GITHUB_TOKEN` is used for GHCR auth (no extra secret needed).

Update the remote path (`/opt/prompt-library`) or image tag in the workflow/compose file if your deployment layout differs.

## Testing & Verification

- `npm run lint` ensures TypeScript/ESLint correctness.
- `npm run build` validates the entire Next + Prisma project builds successfully (recommended before pushing).
- For API routes and DB schema changes, run `npm run prisma:migrate` + `npm run prisma:seed` in a fresh database container to confirm migrations succeed.

## Notes

- Ratings are stored as half-stars (`ratingHalf` integers 2–10). `PromptStats` tracks both lifetime and 7-day aggregates for sorting.
- Comments are nested via adjacency list with enforced `MAX_COMMENT_DEPTH = 6` both client-side and server-side.
- Reporting endpoints simply persist data for later moderation; only admin email (via `ADMIN_EMAIL`) has elevated role now.
