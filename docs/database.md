# Database

The API uses **Sequelize** with **PostgreSQL**. There is no local `data/` file. Set `DATABASE_URL` to a live Postgres connection string.

```
apps/api/src/persistence/
  columns.ts
  sequelize.ts
  transaction.ts
  migrator.ts
  models/
  migrations/
```

## Connect

```bash
# .env (do not commit the real password)
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=verify-full
DATABASE_SSL=true
```

If the password has special characters, URL-encode it. Then:

```bash
npm run migrate
npm run dev
```

Boot also runs pending migrations. `GET /health` returns `{ "ok": true, "database": "up" }` when Postgres is reachable.

Managed hosts (RDS, Neon, Supabase) usually need `DATABASE_SSL=true`. A local Docker Postgres can set `DATABASE_SSL=false`.

## Relations

- `solutions.categoryId` → `categories.id`
- Content `solutionId` is copied from the parent module on write
- Tags live in `tags` + `taggings`
- Steps live in `content_steps`
- Feature outcomes and release highlights are child tables

The modules table is modeled as `CatalogModule`.

Every table `id` is a Postgres `INTEGER` identity/sequence. `created_at` and `updated_at` default to `CURRENT_TIMESTAMP`. Deletes set `deleted_at` (soft delete); live unique indexes ignore deleted rows.

Invite authors by inserting into `users` with `name` and `email` only:

```sql
INSERT INTO users (name, email, role)
VALUES ('Your Name', 'you@example.com', 'admin');
```

Add a new timestamped migration; do not edit one that already ran. Catalog stays empty until an admin writes through `/v1` or in-context publisher controls.
