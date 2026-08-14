# Deploy on Render (SSR)

Aumet Help is a Node process, not a static export. On Render use **Web Services** (`next start`). Do not create a Static Site and do not set `output: 'export'`.

You need two services plus Postgres:

| Service | What it runs | Public URL |
|---|---|---|
| `aumet-help-web` | Next.js SSR | users open this |
| `aumet-help-api` | Fastify `/v1` + `/health` | web proxies `/v1` here |
| Postgres | catalog + sessions | not public |

The web app rewrites `/v1/*` to `API_ORIGIN`, so the browser stays on the web origin and cookies work.

## Fast path (Blueprint)

1. In [Render](https://dashboard.render.com), **New → Blueprint**.
2. Connect GitHub repo `MohamedAbuSamra/aumet-help` (private is fine).
3. Apply `render.yaml` from the repo root.
4. Wait until both services are live. Open the **web** URL (`https://aumet-help-web.onrender.com/en`), not the API URL.

`render.yaml` creates a small Render Postgres instance. If you already use Neon, skip the Blueprint database: delete the `databases:` block, set `DATABASE_URL` on the API service yourself, and set `DATABASE_SSL=true`.

Node 24 comes from `.nvmrc`. The API runs migrations on boot.

## Dashboard (no Blueprint)

### 1. API — Web Service

- **Language:** Node
- **Branch:** `main`
- **Build:** `npm ci --include=dev`
- **Start:** `npm run start -w @aumet-help/api`
- **Health check:** `/health`

Env:

```
NODE_ENV=production
NODE_VERSION=24
DATABASE_URL=postgresql://...
DATABASE_SSL=true
WEB_ORIGIN=https://<web-service>.onrender.com
```

Use `DATABASE_SSL=false` only for Render’s **internal** Postgres URL. For Neon or Render’s external URL, keep `true`.

`--include=dev` is required so `next build` can see TypeScript and so the API can run `tsx` during the first install layout.

### 2. Web — Web Service (this is SSR)

- **Language:** Node
- **Branch:** `main`
- **Build:** `npm ci --include=dev && npm run build -w @aumet-help/web`
- **Start:** `npm run start -w @aumet-help/web`
- **Health check:** `/en`

Env:

```
NODE_ENV=production
NODE_VERSION=24
API_ORIGIN=https://<api-service>.onrender.com
```

`API_ORIGIN` must be set at **build and runtime**. Next bakes it into the `/v1` rewrite. If the web logs `ECONNREFUSED 127.0.0.1:4000`, the web service was built without `API_ORIGIN` and is proxying to itself. Copy the API service URL (no trailing slash) onto **aumet-help-web** as `API_ORIGIN`, then **Clear build cache & deploy** that web service. Do not use root `npm start` on a single Render service — Next and Fastify cannot share one `$PORT`.

Render sets `PORT`. `next start -H 0.0.0.0` listens on it. Do not pin port 3000.

### 3. First admin

The catalog is empty until an admin writes. On the API database:

```sql
INSERT INTO users (name, email, role)
VALUES ('Your Name', 'you@aumet.com', 'admin');
```

Then open `/en/login` on the **web** URL.

## What not to do

- Static Site / `output: 'export'` — App Router, middleware, and `/v1` rewrites need Node.
- Free web plan — instances sleep; the first hit looks like the old 3–4s hang. Use Starter for SSR.
- Pointing users at the API host — login cookies are set through the web origin.
- `next build` while `next dev` is running locally.

## Check

- `GET https://<api>/health` → `{ "ok": true, "database": "up" }`
- `GET https://<web>/en` → HTML (not a JSON API)
- Click Guides — the document should render on the server, then the client loads the list
