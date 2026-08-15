# Persistence agents

- New table → new migration with `up`/`down`. Never rewrite applied migrations.
- Clone column helpers every call. SERIAL ids. Timestamps + `deleted_at`.
- Child tables for tags/steps/outcomes/highlights/blocks — no JSON arrays. `content_blocks` is polymorphic (`parentType` + `parentId`); parents include `gettingStarted`, `guide`, and `release_note`. Image/video display width is `media_width` (20–100), not a JSON blob.
- Translatable copy: JSONB locale map `{ en, ar, fr }` on the column. Reuse `LocaleTextMap` helpers. Do not add `*_translations` child tables.
- Shared helpers in `shared/` (columns, postgres-url, transaction). Models grouped under `models/<domain>/`.
