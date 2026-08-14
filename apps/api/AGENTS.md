# API agents

- Controllers: HTTP only (parse, status, cookies). No SQL.
- Services: auth, catalog rules, CRUD. Call repositories.
- Repositories: Sequelize queries. Transactions for multi-table writes.
- Persistence: migrations + models + columns. Never edit applied migrations.
- Domain: access helpers (`assertPublisher`).
- Validation: Zod schemas shared by controllers.
- Infrastructure: env, cookies, crypto, HTTP errors.

Writes: `admin` or `content`. Lists: `{ data, meta }`. Soft-delete only.
