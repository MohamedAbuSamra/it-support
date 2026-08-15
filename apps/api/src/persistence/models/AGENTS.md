# Models agents

- Import columns from `../../shared/columns.ts`. Named `timestampFields()`.
- Domain folders + barrels: `auth/`, `catalog/`, `content/` (includes relations), `languages/`, `shared/` (tableOptions).
- Composition root: `models/index.ts` (`initModels` + associations).
- Model validators for email, enums, length. `CatalogModule` is the modules class.
