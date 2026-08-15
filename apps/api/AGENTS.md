# API agents

- Controllers: HTTP only (parse, status, cookies). No SQL.
- Services: auth, catalog rules, CRUD. Call repositories.
- Repositories: Sequelize queries. Transactions for multi-table writes.
- Persistence: migrations + models + columns. Never edit applied migrations.
- Domain: access helpers (`assertPublisher`).
- Validation: Zod schemas shared by controllers.
- Infrastructure: env, cookies, crypto, HTTP errors, s3.

**Feature folders (constant structure):** nest by domain inside each layer, with a barrel `index.ts`:

| Group | Controllers | Services | Repositories | Models | Infra |
| --- | --- | --- | --- | --- | --- |
| `auth/` | auth | auth | user, session | user, session | cookies, crypto |
| `catalog/` | catalog + resource CRUD | catalog | category, solution, module | category, solution, module | — |
| `content/` | (via catalog CRUD) | — | feature, guide, video, release-note | same + relations | — |
| `languages/` | languages | languages | language | language | — |
| `uploads/` | uploads | uploads | — | — | s3 |
| `health/` | health | — | — | — | — |
| `shared/` | crud registrar | crud factory | crud + content-children | options, columns | env, http, time |

Import via group barrels (`./controllers/auth`, `./services/shared`, `../repositories/catalog`, `../infrastructure/http`).

Writes: `admin` or `content`. Lists: `{ data, meta }`. Soft-delete only.
