# Aumet Help agent notes

Follow `.cursor/rules/` and the `aumet-help-engineering` skill. Read the `AGENTS.md` in the folder you are editing.

N-tier MVC. Sequelize + Umzug. SERIAL ids. `created_at`/`updated_at` DB defaults. Paranoid `deleted_at`. No JSON blobs. Paginated lists. Email-first auth. Content join at `/join`. First admin once at `/join/admin`. Views map typed arrays — no copied JSX. **CSS lengths: rem only (no `px`)**. Public UI must be responsive (phone → desktop).

**Shell (every new screen):** `AppShell` is `h-svh` / `overflow-hidden`; only `main` scrolls. Safe-area on the content column once — never on a fixed `h-*` navbar. Prefer `flex-1` to fill space; never `min-h-dvh` / `70dvh` inside the shell (phantom scroll on small screens).

Public pages SSR. Node 24.
