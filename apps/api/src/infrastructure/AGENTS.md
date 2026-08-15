# Infrastructure agents

- No business rules. Hash session tokens. `COOKIE_SECURE` in production.
- `HttpError` + `sendError` for the API error contract.
- Capability folders + barrel `index.ts`: `cookies/`, `crypto/`, `env/`, `http/`, `time/`, `s3/`.
- Import via `@…/infrastructure/<capability>/index.js` (or relative `../../infrastructure/<capability>/index.js`).
