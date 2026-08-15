# Controllers agents

- Register routes only. Call `app.services.*`. Never touch Sequelize.
- Use `parseSchema`, `sendError` / `HttpError`. Map Zod to `error.fields`.
- Auth cookies via `infrastructure/cookies`. Rate-limit login and registrations.
- One feature folder per domain + barrel `index.ts`: `auth/`, `catalog/`, `languages/`, `uploads/`, `health/`, `shared/`.
