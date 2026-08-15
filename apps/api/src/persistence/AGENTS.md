# Persistence agents

- New table → new migration with `up`/`down`. Never rewrite applied migrations.
- Clone column helpers every call. SERIAL ids. Timestamps + `deleted_at`.
- Child tables for tags/steps/outcomes/highlights — no JSON blobs.
- Shared helpers in `shared/` (columns, postgres-url, transaction). Models grouped under `models/<domain>/`.
