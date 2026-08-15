# Controllers agents

- Orchestrate models → views. No duplicated markup.
- Public list/detail: await data on the server for SEO.
- Auth/session helpers stay cookie-based.
- Feature folders + barrel `index.ts`: `admin/`, `apps/`, `auth/`, `collection/`, `home/`, `languages/`, `layout/`, `search/`, `shared/`.
- Prefer `@/controllers/<feature>` imports.
