# Repositories agents

- Async only. Use `withTransaction` for multi-table writes.
- No N+1. Paginate `{ data, meta }`. Soft-delete (`paranoid`).
- Do not put Zod or HTTP concerns here.
- Group by domain folder + barrel `index.ts`:
  - `auth/` — user, session
  - `catalog/` — category, solution, module
  - `content/` — feature, guide, video, release-note, getting-started
  - `languages/` — language
  - `shared/` — crud factory, content-children helpers
- Import via group barrels (`../repositories/auth`, `../repositories/catalog`, …).
