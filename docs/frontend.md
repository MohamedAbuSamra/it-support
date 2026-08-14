# Frontend

The web app uses the same n-tier MVC and CRUD verbs as the API.

```
app/ pages          thin routes
controllers/        GET POST PUT DELETE + view selection
models/             /v1 client
views/              props only, `@/components/base`
```

## SOLID

- **Single responsibility:** pages route, controllers choose data + view, models talk HTTP, views render.
- **Open/closed:** a new resource is `createCrudClient` + `createResourceController`. Pages do not change.
- **Liskov:** every resource controller exposes `get`, `post`, `put`, `delete`.
- **Interface segregation:** list/detail pages use `get`; admin writes use `post` / `put` / `delete`.
- **Dependency inversion:** controllers depend on the CRUD client interface, not `fetch`.

## DRY

- One HTTP helper: `models/http.ts`
- One CRUD client: `models/crud.ts` (`createCrudClient`)
- One resource controller factory: `controllers/crud.controller.ts`
- Collection pages share `renderCollection`

## Controllers

| Controller | GET | POST | PUT | DELETE |
|---|---|---|---|---|
| `sessionChallengeController` | | check email | | |
| `sessionController` | current user | create password or login | refresh | logout |
| `solutionsController` | list / `:id` | create | replace | delete |
| `modulesController` | same | same | same | same |
| `featuresController` | same | same | same | same |
| `guidesController` | same | same | same | same |
| `videosController` | same | same | same | same |
| `releaseNotesController` | same | same | same | same |
| `categoriesController` | same | same | same | same |

Example:

```ts
await solutionsController.get()
await solutionsController.post(body)
await solutionsController.put(id, body)
await solutionsController.delete(id)
```

Login uses `sessionChallengeController.post({ email })`, then `sessionController.post({ email, password })`. Logout uses `sessionController.delete()`.
