# Models agents

- Talk to `/v1` only. Throw `ApiError` with code/message.
- No UI. No cookies manipulation outside session helpers.
- Feature folders + barrel `index.ts`: `auth/`, `catalog/`, `languages/`, `uploads/`, `shared/`.
- Prefer `@/models/<feature>` imports. Name files `*.model.ts` when they are domain clients.
