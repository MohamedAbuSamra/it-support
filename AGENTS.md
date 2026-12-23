# IT Support — agent instructions

**Canonical instructions for every AI coding agent** (Cursor, Codex, Claude Code, and others). Do not invent a parallel rule set.

## Before you write code

1. Read **this file**.
2. Read the nearest folder **`AGENTS.md`** for the files you edit (api / web / persistence / views / …).
3. Apply the engineering skill: [`.cursor/skills/it-support-engineering/SKILL.md`](.cursor/skills/it-support-engineering/SKILL.md) (+ [`reference.md`](.cursor/skills/it-support-engineering/reference.md) when stuck).
4. Cursor also loads [`.cursor/rules/`](.cursor/rules/) automatically — same content, not a second source of truth. Other agents: open those `.mdc` files when editing matching paths.

| Topic | File |
| --- | --- |
| Always-on bar | [`.cursor/rules/it-support.mdc`](.cursor/rules/it-support.mdc) |
| Web UI / rem / shell / `app-*` | [`.cursor/rules/web-ui.mdc`](.cursor/rules/web-ui.mdc) |
| EN/AR RTL (`start`/`end`) | [`.cursor/rules/web-rtl.mdc`](.cursor/rules/web-rtl.mdc) |
| Web MVC | [`.cursor/rules/web-mvc.mdc`](.cursor/rules/web-mvc.mdc) |
| API / persistence | [`.cursor/rules/api.mdc`](.cursor/rules/api.mdc), [`persistence.mdc`](.cursor/rules/persistence.mdc), layer rules |

Human docs: [`README.md`](README.md), [`docs/`](docs/).

## Product shape

N-tier TypeScript IT support platform for app content: Fastify + Sequelize/PostgreSQL + Next.js (EN/AR). Catalog empty until a publisher writes. Node 24. Public pages SSR.

- Auth: content join at `/join`. Invite the first admin with a `users` row. No `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Views: typed arrays + `.map()` — no copied JSX. Import only `@/components/base`. Photos use `BaseImage` (never a raw `<img>`) so wide, tall, large, and small images fit without cropping.
- Schema: migrations own it. SERIAL ids. `created_at`/`updated_at` DB defaults. Soft-delete `deleted_at`. No JSON blobs for tags/steps/outcomes. **Translatable copy** is JSONB `{ en, ar, fr }` (`LocaleTextMap`) — reuse shared parse/display helpers + `BaseLocaleTextFields`; do not add a child table per language. **WYSIWYG blocks** (getting started, later guides) are `content_blocks` child rows (`text` / `step` / `image` / `video`), not HTML or JSON arrays. Paginate lists `{ data, meta }`.
- **Feature folders:** keep n-tier layers, but nest by domain inside each layer (`controllers/auth/`, `repositories/catalog/`, `views/publisher/`, …) with a barrel `index.ts`. Do not add flat files at a layer root when a feature group exists. Cross-feature imports use the barrel; siblings use `./`. Same layout on new projects that use this n-tier layout. Details: skill `reference.md` → Feature folders.
- **Web storage:** `apps/web/src/storage/` (`sessionStore` / `localStore`). Features cache via that layer — do not call `sessionStorage` / `localStorage` in a feature folder.

## UI non-negotiables

- **CSS lengths: rem only** — never `px` or Tailwind `[Npx]`.
- **RTL (EN/AR):** always logical **`start` / `end`** (`ps`/`pe`, `ms`/`me`, `text-start`). Never physical `left`/`right`/`pl`/`pr`/`text-left` for layout. Exceptions: `left-1/2 -translate-x-1/2` for true centering; explicit `rtl:`/`ltr:` drawer transforms. Details: [`web-rtl.mdc`](.cursor/rules/web-rtl.mdc).
- **App styles:** shared patterns in `apps/web/src/app/globals.css` as `app-*` (`@layer components`) + Base composites. Do not paste long utility stacks in views.
- **Shell:** `AppShell` is `h-svh` + `overflow-hidden`; **only `main` scrolls**. Safe-area on the content column once — never on a fixed-height navbar. New screens: `flex-1`, never `min-h-dvh` / `70dvh` inside the shell.

## Do not

- Edit an applied migration; commit `.env` / Neon URLs; seed a demo catalog.
- Run `next build` while `next dev` is running.
- Load public catalog lists only in `useEffect` (SSR required).
- Duplicate Cursor rules into Claude/Codex-only copies — **update this `AGENTS.md` and `.cursor/rules/` together**.

## Keeping agents in sync

| Tool | Entry |
| --- | --- |
| Cursor | `AGENTS.md` + `.cursor/rules/` + skill |
| Codex | `AGENTS.md` (this file) |
| Claude Code | [`CLAUDE.md`](CLAUDE.md) → this file |

When you add a convention, update **`AGENTS.md`** (and the matching `.cursor/rules/*.mdc` / skill bullet). Do not leave the rule only in a chat transcript.
