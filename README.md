# Aumet Help

TypeScript monorepo for the Aumet organization help center. The catalog starts empty — no demo products or seeded copy.

## Apps

- `apps/web` — Next.js App Router (SSR, EN/AR)
- `apps/api` — Fastify + PostgreSQL (auth, catalog, search)
- `packages/shared` — domain types and `/v1` API paths

## Architecture

N-tier + MVC on both sides. Each layer only talks to the one below it.

```
Presentation (controllers + views)
        ↓
Application (services / models)
        ↓
Persistence (repositories + PostgreSQL)
```

### API (`apps/api/src`)

| Layer | Folder | Role |
|---|---|---|
| Presentation | `controllers/` | HTTP only: parse, status codes, cookies |
| Application | `services/` | Auth, catalog, search, solutions |
| Persistence | `repositories/` + `persistence/` | Sequelize models, migrations, queries |
| Infrastructure | `infrastructure/` | Env, crypto, cookies, errors |

### Web (`apps/web/src`)

| Layer | Folder | Role |
|---|---|---|
| Routing | `app/` | Thin Next.js entries |
| Controller | `controllers/` | Load models, pick a view |
| View | `views/` | Render UI from props (`@/components/base` only) |
| Model | `models/` | Talk to `/v1` |

## Run

Node 24 (`nvm use` reads `.nvmrc`). Then:

```bash
cp .env.example .env
```

Set a live Postgres `DATABASE_URL` (not committed):

```
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=verify-full
DATABASE_SSL=true
```

URL-encode special characters in the password. Hosted Postgres usually needs SSL; a local Docker instance can set `DATABASE_SSL=false`. Then:

```bash
npm install
npm run migrate
npm test
npm run dev
```

Boot also applies pending migrations. Confirm with `GET http://127.0.0.1:4000/health` → `{ "ok": true, "database": "up" }`.

- Web: http://127.0.0.1:3000/en
- Phone / iPad on the same Wi-Fi: `http://<your-mac-lan-ip>:3000/en` (Next prints this as Network after `npm run dev`)
- API: http://127.0.0.1:4000/health

The web app proxies `/v1/*` to the API so browser cookies stay same-origin.

## Docs

- **[AGENTS.md](AGENTS.md)** — canonical instructions for **any** AI agent (Cursor, Codex, Claude Code). Start here before coding.
- [CLAUDE.md](CLAUDE.md) — Claude Code entry (points at `AGENTS.md`)
- [Architecture](docs/architecture.md) — n-tier, MVC, DRY, SOLID
- [API](docs/api.md) — GET, POST, PUT, DELETE
- [Database](docs/database.md) — Sequelize, relations, migrations
- [OpenAPI](docs/openapi.yaml) — machine-readable contract
- [Frontend](docs/frontend.md) — same verbs on the web
- [Render SSR](docs/render.md) — one Web Service, `npm start`, not a static export

## Agents

Every n-tier folder has `AGENTS.md` (and usually `README.md`). Cursor rules live in `.cursor/rules/` (always-apply + per-layer globs). Start at root `AGENTS.md`, then open the folder you will edit.

**UI:** lengths in `rem` only (no `px`). Mobile-first responsive. Views use `@/components/base` only.

Add a row to `users` (`name`, `email`, no password, no id), or open `/en/join/admin` once to create the first admin (not linked in the UI). Content writers join at `/en/join`. Readers do not need an account. Sign in at `/en/login`.

