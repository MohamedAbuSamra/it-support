# Services agents

- Own business rules. No Fastify `request`/`reply`.
- Assert publisher before catalog writes. Copy `solutionId` from parent module — never trust client.
- Ship Vitest tests when behavior changes.
- One feature folder per domain + barrel `index.ts`: `auth/`, `catalog/`, `languages/`, `uploads/`, `shared/`. Composition root stays `services/index.ts`.
