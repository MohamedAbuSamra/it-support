---
name: aumet-help-engineering
description: >-
  Engineering bar for Aumet Help and similar TypeScript n-tier apps (Sequelize,
  Fastify, Next.js). User-level skill at ~/.cursor/skills — apply this global
  copy first, not only a project .cursor/skills folder. Use when working in
  explain/aumet-help, adding migrations or models, writing API/web CRUD,
  grouping files by feature folder, or when the user says build like they train
  you every day.
---

# Aumet Help engineering

This is the **user-level** skill (`~/.cursor/skills/aumet-help-engineering`). Apply it **before writing code**, in any Cursor project — do not wait for a repo `.cursor/skills` copy. In the aumet-help repo, also follow root `AGENTS.md`. Also apply `database-data-modeling`, `testing-patterns`, `security-best-practices`, `api-design-restful`, `dry-solid-principles`, `error-handling-logging`, `validation-input-sanitization`, and `master-engineering-standards`.

A migrations folder is not a data model. Do not ship JSON arrays for tags/steps/outcomes, duplicated Feature/Guide/Video schemas, or `findAll()` with no limit. Translatable copy is JSONB `{ en, ar, fr }` (`LocaleTextMap`), not a child table.

## Non-negotiables

1. **Schema lives in versioned Sequelize + Umzug migrations** with `up` and `down`. Never edit a migration that already ran; add a new file.
2. **1NF:** no arrays in TEXT/JSON columns. Tags, steps, outcomes, highlights, and WYSIWYG `content_blocks` (`text` / `step` / `image` / `video`) are child tables. Translatable copy is the exception: JSONB `{ en, ar, fr }` via `LocaleTextMap` helpers + `BaseLocaleTextFields` — do not add `*_translations` tables.
3. **Real FKs.** `solutions.categoryId` → `categories`. Content `solutionId` is taken from the parent module, not trusted from the client.
4. **Define columns once** in `persistence/shared/columns.ts` (or `persistence/columns.ts` on older trees). Models and migrations import them. Helpers must return a **new object** each call (Sequelize mutates defs).
5. **Repositories are async**, use transactions for multi-table writes, eager-load or batch-load children (no N+1).
6. **Lists are paginated** `{ data, meta: { page, limit, total } }`. Default limit 20, max 100. Search is a SQL query, not load-the-catalog-and-filter.
7. **Validate at HTTP (Zod `.trim()`) and on the model** (`isEmail`, enums, length). Re-parse child rows with Zod; never `JSON.parse as T`.
8. **Tests ship with behavior.** Vitest for services, persistence, and auth. CI runs lint, typecheck, and tests.
9. **Security:** hash session tokens at rest, `httpOnly` cookies, `secure` in production, login rate limit, Helmet, no secrets in git.
10. **N-tier:** controllers → services → repositories (web: controllers → models → views). Views import only `@/components/base`. camelCase in TS/docs; snake_case only in SQL.
11. **Integer sequence PKs** (`serialId()`). Do not generate string ids for tables. Sessions PK is `token_hash`. Request ids may stay `createId('req')`.
12. **Every table** has `created_at` / `updated_at` `DEFAULT CURRENT_TIMESTAMP`, nullable `deleted_at`, Sequelize `timestamps` + `paranoid`. Unique values use partial indexes `WHERE deleted_at IS NULL`. Never `force: true`.
13. **Email-first auth.** Content writers register at `/join` (role `content`). Invite the first admin with a `users` row (or POST `/v1/admin-registrations` once). No `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Catalog stays empty until a publisher writes through `/v1` or in-context publisher controls.
14. **No copied JSX.** Repeated cards, fields, nav items, or locale options are a typed array/object plus `.map()`. Shared wrappers (`BaseField`) — not duplicated `div`s.
15. **Public catalog pages SSR** so search engines and first paint see titles, summaries, and article bodies. Do not load public lists only in `useEffect`.
16. **CSS lengths use `rem` only** — never `px` or Tailwind `[Npx]`. Prefer theme scale tokens. UI is mobile-first responsive (phone → desktop), including safe-area and `svh` shell.
17. **RTL is logical directions only.** EN/AR UI must use `start`/`end` (`ps`/`pe`, `ms`/`me`, `text-start`, `border-s`/`border-e`). Never physical `left`/`right`/`pl`/`pr`/`text-left` for layout. Exceptions: `left-1/2 -translate-x-1/2` for true centering; explicit `rtl:`/`ltr:` transform flips for drawers. Project rule: `.cursor/rules/web-rtl.mdc`.
18. **Layer docs:** every n-tier folder has `AGENTS.md` (and usually `README.md`). Read the nearest one before editing.
19. **App shell viewport:** `AppShell` is `h-svh` + `overflow-hidden`; only `main` scrolls. Safe-area on the content column once. Never put safe-area padding on a fixed-height navbar. New screens use `flex-1`, not `min-h-dvh` / `70dvh` inside the shell.
20. **App styles with Tailwind:** shared UI patterns live in `apps/web/src/app/globals.css` as `app-*` under `@layer components`. Views use Base composites that apply those classes — do not duplicate long utility stacks across screens.
21. **Feature folders inside every layer.** Keep n-tier layers, but nest **by domain/feature** inside them — never dump new `.ts`/`.tsx` files flat at the layer root when a domain group exists. Each feature folder has a barrel `index.ts`. Cross-feature imports use the barrel (`../repositories/auth`, `@/views/publisher`). Sibling files in the same folder use relative `./` imports. Same rule on **new projects** built like Aumet Help. See [reference.md](reference.md) for the group map.

## Database workflow

1. Design tables and FKs first.
2. Add `apps/api/src/persistence/migrations/<timestamp>-<name>.ts`.
3. Update the matching model (`timestampFields()` with **named** keys, not `Record<string, …>`).
4. Map through a repository. Domain types stay in `@aumet-help/shared`.
5. Connect with `DATABASE_URL` (PostgreSQL). Rewrite `sslmode=require` to `verify-full`. Never use a local SQLite file.

See [reference.md](reference.md) for table shapes, feature folders, auth, verification, and paid-for mistakes.

## Do not

- Edit an applied migration (including “just IF NOT EXISTS”)
- Reintroduce SQLite, Axios, demo catalog, or demo passwords
- Store `tagsJson` / `stepsJson` / `outcomesJson`
- Leave `solution.category` as a free string next to a `categories` table
- Send client `solutionId` on content writes; copy it from the parent module
- Return unbounded arrays from list endpoints
- Hard-delete (`force: true`) or skip `deleted_at`
- Put admin credentials in env or the UI
- Commit `.env` or Neon credentials
- Run `next build` while `npm run dev` is serving the web app
- Copy-paste label/input `div`s, catalog cards, or nav items — use a typed array and `.map()`
- Use `px` or Tailwind `[Npx]` in CSS/classNames — rem only
- Use physical `left`/`right`/`pl`/`pr`/`text-left` in UI — use `start`/`end` (EN/AR RTL)
- Duplicate long Tailwind stacks in views — add or reuse an `app-*` class / Base composite
- Skip tests because "the catalog is empty"
- Call the job done when only folders exist
- Leave new modules as flat files in `controllers/`, `services/`, `repositories/`, `models/`, `views/`, `config/`, etc. — put them in the matching feature folder + barrel
- `AbortSignal.timeout` / fetch timeouts with no product SLA (they abort Neon, then retry; the page waits the full timeout)
- Load public catalog lists only in `useEffect` — search engines and first paint need SSR HTML
