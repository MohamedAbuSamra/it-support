# Storage agents

Browser persistence layer. No business rules. No `/v1` calls.

- `session/` — tab-scoped `sessionStorage`
- `local/` — durable `localStorage`
- Shared JSON get/set/remove lives in `shared/`. Features pass a key + type guard; they do not touch `window`.
- Import via `@/storage` (or `@/storage/session`, `@/storage/local`).
