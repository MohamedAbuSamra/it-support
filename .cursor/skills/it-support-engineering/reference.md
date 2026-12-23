# IT Support reference

## Feature folders (inside n-tier layers)

Keep layers (`controllers` → `services` → `repositories` / web `controllers` → `models` → `views`). **Inside each layer, nest by domain** with a barrel `index.ts`. Do not add flat siblings at the layer root when a group already exists.

### API groups

| Group | Controllers | Services | Repositories | Persistence models | Infrastructure |
| --- | --- | --- | --- | --- | --- |
| `auth/` | auth | auth | user, session | user, session | cookies, crypto |
| `catalog/` | catalog + resource CRUD | catalog | category, solution, module | same | — |
| `content/` | (via catalog CRUD) | — | feature, guide, video, release-note, getting-started | same + relations | — |
| `languages/` | languages | languages | language | language | — |
| `uploads/` | uploads | uploads | — | — | s3 |
| `health/` | health | — | — | — | — |
| `shared/` | crud registrar | crud factory | crud + content-children | options; columns under `persistence/shared/` | env, http, time |
| other | — | — | — | — | capability folders (`cookies/`, `crypto/`, …) |

Also: `domain/access/`, `validation/schemas/`.

### Web groups

| Layer | Feature folders |
| --- | --- |
| `controllers/` | `apps/`, `auth/`, `collection/`, `home/`, `languages/`, `layout/`, `search/`, `settings/`, `shared/`, `theme/` |
| `models/` | `auth/`, `catalog/`, `languages/`, `theme/`, `uploads/`, `shared/` |
| `views/` | `apps/`, `auth/`, `collection/`, `getting-started/`, `guides/`, `home/`, `publisher/`, `search/`, `settings/`, `release-notes/` |
| `config/` | `access/`, `apps/`, `routes/` |
| `providers/` | `auth/`, `app/`, `languages/`, `theme/` |
| `i18n/` | `routing/`, `navigation/`, `request/` |
| `storage/` | `session/`, `local/` |
| `utils/` | `cn/` |

**Imports:** cross-feature → barrel (`@/views/publisher`, `../repositories/catalog`). Same folder → relative `./`. Framework entry files that must stay at a fixed path (`middleware.ts`, `app.ts`, `index.ts`) stay at the root.

**New projects:** use this same layer + feature-folder layout from day one — do not start flat and reorganize later.

## Persistence layout

```
apps/api/src/persistence/
  shared/
    columns.ts        shared column defs (migrations + models)
    postgres-url.ts
    transaction.ts    withTransaction
  sequelize.ts        PostgreSQL connection via DATABASE_URL
  migrator.ts         Umzug
  models/
    auth/ catalog/ content/ languages/ shared/
    index.ts          initModels + associations
  migrations/         [timestamp]-name.ts up/down
```

Class name for the modules table: `CatalogModule` (not `Module`).

## Schema defaults (every table)

| Column | Rule |
|---|---|
| `id` | Postgres `SERIAL` / INTEGER sequence. Not a string. Exception: `sessions.token_hash` is the PK. |
| `created_at` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` plus a `BEFORE UPDATE` trigger |
| `deleted_at` | nullable; Sequelize `paranoid: true` |

Uniqueness (email, slugs, tag names, parent+slug) is a **partial unique index** `WHERE deleted_at IS NULL`. Table `UNIQUE` constraints block reuse after soft delete.

`timestampFields()` must return `{ createdAt, updatedAt, deletedAt }`, not `Record<string, …>`. Column helpers clone their object every call.

## Child tables (not JSON)

| Parent | Children |
|---|---|
| any tagged content | `tags` + `taggings` (parentType, parentId, tagId) |
| feature, guide | `content_steps` (parentType, parentId, title, description, sortOrder) |
| feature | `feature_outcomes` (featureId, body, sortOrder) |
| feature, guide, getting started, release note | `content_blocks` (parentType, parentId, kind, titles, body, media) |
| release note | `release_highlights` (releaseNoteId, body, sortOrder) |

`solutions.categoryId` FK → `categories.id`. Read DTO may include `category` as the name from the join.

## List contract

```
GET /v1/solutions?page=1&limit=20
{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 0 } }
```

GET by id returns the entity. POST 201 + `Location`. PUT full replace. DELETE 204 (soft).

Errors:

```
{ "error": { "code": "invalid_body", "message": "...", "fields": { "slug": ["..."] }, "requestId": "req_..." } }
```

## Auth

- POST `/v1/session-challenges` `{ email }` → `{ next: "createPassword" | "login", name, email }`
- POST `/v1/sessions` `{ email, password }` creates the password on first visit or signs in
- POST `/v1/registrations` `{ name, email, password }` → content writer (rate limited)
- POST `/v1/admin-registrations` `{ name, email, password }` → first admin only; 404 after that
- Store `sha256(token)` in `sessions.token_hash`; cookie holds the raw token
- Catalog writes: `admin` or `content`. Readers have no account.

Env is `API_ORIGIN`, `WEB_ORIGIN`, `DATABASE_URL`, `DATABASE_SSL`. No `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Verification

```bash
npm run migrate
npm test
npm run build -w @it-support/api
```

Do **not** run `next build` / `npm run build -w @it-support/web` while `npm run dev` is running. That leaves a production `.next` cache and `Cannot find module './383.js'`. If you did, delete `apps/web/.next` and restart `npm run dev`.

Health: `GET /health` → `{ ok: true, database: "up" }`. Postgres only. Set `DATABASE_URL`. Rewrite `sslmode=require` to `verify-full`.

## Views

Repeated markup is data. Put fields, sections, nav links, and locales in a typed array or `Record`, then `.map()`. Use `BaseField` for label+control. Localized strings use `BaseLocaleTextFields` (one field per enabled language) — do not copy per-language inputs in each form. Do not hand-write three admin cards or three login inputs.

CSS lengths are **rem only** (never `px` / `[Npx]`). Prefer Tailwind scale tokens. UI is mobile-first responsive. **RTL:** always `start`/`end` (`ps`/`pe`, `text-start`) — never `left`/`right`/`pl`/`pr` for layout (see `.cursor/rules/web-rtl.mdc`). Each layer folder has `AGENTS.md` — read it before editing.

## Paid-for mistakes (do not repeat)

- SQLite / `DATABASE_PATH` / `help.sqlite` after the app is on Postgres
- JSON/TEXT arrays for tags, steps, outcomes, highlights
- Child tables for `{ en, ar, fr }` copy — store a JSONB locale map on the column and reuse `LocaleTextMap`
- `createId()` string PKs on tables
- Shared column helper objects (Sequelize copied `primaryKey` onto the next table; `sessions` got `id` instead of `token_hash`)
- Editing a migration that already ran on Neon
- ORM-only timestamps; missing `created_at` / `updated_at` defaults in Postgres
- Hard `DELETE` with no `deleted_at`
- Table `UNIQUE` constraints that conflict with soft delete
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` bootstrap and demo passwords in the UI
- Seeding a demo catalog
- Axios instead of native `fetch` in `apps/web`
- Committing `.env` or the Neon URL
- Trusting client `solutionId` instead of copying it from the parent module
- Copied JSX (`div.space-y-2` fields, three admin cards, hardcoded `en`/`ar` select items) instead of `.map()` over typed data
- `AbortSignal.timeout(3000)` on catalog `fetch` (first `/en` took 4s: abort, fallback, retry)
- Loading public catalog lists only in `useEffect` — public pages SSR titles/bodies for SEO and first paint
- Using `px` / Tailwind `[Npx]` — rem only; fluid root `rem` + mobile-first breakpoints
- Physical `left`/`right`/`pl`/`pr`/`text-left` in EN/AR UI — use logical `start`/`end` (checkmarks and dialog close break in Arabic otherwise)
- Hardcoding layout without safe-area / `svh` so iPhone/iPad chrome clips sticky headers
- Stacking safe-area `pt` on a fixed `h-*` navbar, or `min-h-dvh` / `70dvh` inside `AppShell` — causes phantom scroll on small screens while content still has empty space
- Skipping the nearest folder `AGENTS.md` when jumping layers
- Dumping new `.ts`/`.tsx` files flat in a layer root (`controllers/auth.controller.ts`) instead of the feature folder + barrel (`controllers/auth/`)
