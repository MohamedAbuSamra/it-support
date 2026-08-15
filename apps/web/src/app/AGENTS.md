# App router agents

- Locale pages call controllers. No business logic or Sequelize.
- Keep `page.tsx` thin. Public catalog routes must SSR data.
- Unknown paths and missing pages redirect to that locale’s home (`/en/`, `/ar/`, `/fr/`). Do not render a 404 through the root layout.
