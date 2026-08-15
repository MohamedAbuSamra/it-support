# Models agents

- Talk to `/v1` only. Throw `ApiError` with code/message.
- No UI. No cookies manipulation outside session helpers.
- Browser cache: `@/storage` (`sessionStore` / `localStore`). Do not call `sessionStorage` / `localStorage` from a feature folder.
- Feature folders + barrel `index.ts`: `auth/`, `catalog/`, `languages/`, `theme/`, `uploads/`, `shared/`.
- `theme/` persists light/dark in `localStore` (no `/v1`). Unset means follow system color scheme.
- Prefer `@/models/<feature>` imports. Name files `*.model.ts` when they are domain clients.
