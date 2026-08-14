# Architecture

Aumet Help is an n-tier MVC monorepo. Each layer depends only on the layer below it.

```
Web views  →  web controllers  →  web models  →  /v1
                                                    ↓
API controllers  →  services  →  repositories  →  PostgreSQL
```

## SOLID

- **Single responsibility:** controllers parse HTTP, services own rules, repositories own data access.
- **Open/closed:** new catalog resources register through `registerCrudController` without changing existing handlers.
- **Liskov:** every catalog repository implements `CrudRepository` and is interchangeable in `createCrudService`.
- **Interface segregation:** services that only read (catalog, search) take `ReadableRepository`, not the write surface.
- **Dependency inversion:** services depend on repository interfaces, not Sequelize models.
- Persistence: child tables for tags/steps/outcomes, `categoryId` FK, paginated lists.

## DRY

- One CRUD service (`createCrudService`) and one CRUD controller (`registerCrudController`) for GET, POST, PUT, and DELETE.
- Shared validation lives in `apps/api/src/validation/schemas.ts`.
- Shared errors live in `apps/api/src/infrastructure/http.ts`.
- Catalog GET is composed from the same repositories the resource controllers use.

## MVC on the API

| HTTP | Controller | Meaning |
|---|---|---|
| GET | list / show | Read |
| POST | create | Create |
| PUT | replace | Full replace |
| DELETE | remove | Delete |

Writes on catalog resources require a publisher session (`admin` or `content`). Reads are public.

Sessions: POST `/v1/session-challenges` with email, then POST `/v1/sessions` to create a password or sign in. PUT refresh. DELETE logout.

Catalog and search are read models (`GET` only). Mutations go through `/v1/solutions`, `/v1/modules`, and the other resource paths.

## MVC on the web

Same four verbs as the API, through `createResourceController`:

| HTTP | Controller | Meaning |
|---|---|---|
| GET | `get()` / `get(id)` | Read |
| POST | `post(body)` | Create |
| PUT | `put(id, body)` | Full replace |
| DELETE | `delete(id)` | Delete |

- `app/` routes are thin.
- `controllers/` load models and choose a view.
- `views/` render props and import only `@/components/base`.
- `models/` call `/v1` through one HTTP helper.

See [Frontend](frontend.md).
