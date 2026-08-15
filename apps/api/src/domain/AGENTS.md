# Domain agents

- Keep functions pure. `assertPublisher` = admin or content.
- No Fastify, Sequelize, or env reads here.
- Feature folder: `access/` (+ barrel `index.ts`).
