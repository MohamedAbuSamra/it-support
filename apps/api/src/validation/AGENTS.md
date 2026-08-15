# Validation agents

- `.trim()` strings. Reuse schemas across controllers. `localeTextMapSchema(max)` for `{ en, ar, fr }` columns.
- Controllers call `parseSchema`. Do not duplicate field rules in services.
- Schemas live in `schemas/` (+ barrel `index.ts`).
