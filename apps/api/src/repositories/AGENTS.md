# Repositories agents

- Async only. Use `withTransaction` for multi-table writes.
- No N+1. Paginate `{ data, meta }`. Soft-delete (`paranoid`).
- Do not put Zod or HTTP concerns here.
