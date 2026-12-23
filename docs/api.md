# API

Base URL in development: `http://127.0.0.1:4000`

The Next.js app proxies `/v1/*` so the browser can stay on `http://127.0.0.1:3000`.

Errors:

```json
{ "error": { "code": "not_found", "message": "Solution not found", "requestId": "req_…" } }
```

Validation errors also include `fields`.

## Sessions

Cookie: `it_support_session` (httpOnly, SameSite=lax, `secure` in production). The API stores `sha256(token)`, not the raw cookie. Session challenge and login are rate-limited.

| Method | Path | Auth | Result |
|---|---|---|---|
| POST | `/v1/session-challenges` | none | `{ next, name, email }` |
| GET | `/v1/sessions/me` | session | `{ user }` |
| POST | `/v1/sessions` | none | set password if missing, then cookie |
| PUT | `/v1/sessions` | session | rotate cookie |
| DELETE | `/v1/sessions` | session | logout, 204 |

`next` is `createPassword` or `login`. Challenge body: `{ "email": "string" }`. Session body: `{ "email": "string", "password": "string" }` (password min 8). Users are inserted with `name` and `email` only; the first successful POST `/v1/sessions` stores the password hash.

## Catalog read models

| Method | Path | Auth | Result |
|---|---|---|---|
| GET | `/v1/catalog` | public | full catalog |
| GET | `/v1/search?q=&type=` | public | `{ results }` |

`type` is `all` \| `guides` \| `videos` \| `features` \| `releases`.

## Uploads

| Method | Path | Auth | Result |
|---|---|---|---|
| POST | `/v1/uploads` | content/admin | `{ url, key, contentType, size, kind }` |
| GET | `/v1/media/*` | public | streams the object (for private buckets) |

Multipart: `file` required. Also send `kind` (`image` \| `video`), **`appSlug`** (required), optional `featureSlug`. Query params with the same names are accepted.

Object keys:

```
it-support/{appSlug}/image/{id}.{ext}
it-support/{appSlug}/video/{id}.{ext}
it-support/{appSlug}/features/{featureSlug}/image|video/{id}.{ext}   # optional later
```

Returned `url` uses `S3_PUBLIC_BASE_URL` when set; otherwise `{WEB_ORIGIN}/v1/media/{key}` so logos load even if the bucket is private.

- **image:** JPEG, PNG, WebP, GIF — max 25 MB
- **video:** MP4, WebM, MOV — max 100 MB

Requires S3 env vars. UI fields also accept a pasted http(s) URL without uploading.

## Resources (GET, POST, PUT, DELETE)

Each resource supports:

| Method | Path | Auth | Status |
|---|---|---|---|
| GET | `/v1/{resource}?page=&limit=` | public | 200 `{ data, meta }` |
| GET | `/v1/{resource}/{id}` | public | 200 item |
| POST | `/v1/{resource}` | admin | 201 + `Location` |
| PUT | `/v1/{resource}/{id}` | admin | 200 replaced |
| DELETE | `/v1/{resource}/{id}` | admin | 204 |

Resources:

- `/v1/solutions`
- `/v1/modules`
- `/v1/features`
- `/v1/guides`
- `/v1/videos`
- `/v1/release-notes`
- `/v1/categories`

POST/PUT bodies use camelCase fields from `@it-support/shared` write types. Solutions take `categoryId`. Features, guides, and videos take `moduleId` (the API sets `solutionId` from the module). PUT replaces the whole resource.

Machine-readable contract: [openapi.yaml](openapi.yaml).

## Health

| Method | Path | Result |
|---|---|---|
| GET | `/health` | `{ "ok": true, "database": "up" }` |
