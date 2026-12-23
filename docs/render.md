# Deploy on Render (SSR)

One product, one URL. Next.js and the API run in the **same** Web Service.

Render only exposes `$PORT`. Next listens there. The API listens on `127.0.0.1:4000` inside the container. The browser talks only to the web URL; Next proxies `/v1` and `/health` to the API.

Do not create a Static Site. Do not set `output: 'export'`. Do not create a second API service.

## Fast path (Blueprint)

1. In [Render](https://dashboard.render.com), **New → Blueprint**.
2. Connect the GitHub repo for this project.
3. Apply `render.yaml` only for a new stack. The live service already exists — push to `main` to redeploy it.
4. Open `https://aumet-help.onrender.com/en/`.

If you already use Neon, remove the `databases:` block and set `DATABASE_URL` plus `DATABASE_SSL=true` on the service.

## Dashboard (one Web Service)

- **Language:** Node
- **Branch:** `main`
- **Build:** `npm ci --include=dev && npm run build`
- **Start:** `npm start`
- **Health check:** `/en/`

Env:

```
NODE_ENV=production
NODE_VERSION=24
API_ORIGIN=http://127.0.0.1:4000
HOST=127.0.0.1
DATABASE_URL=postgresql://...
DATABASE_SSL=true
WEB_ORIGIN=https://<this-service>.onrender.com
S3_BUCKET=
S3_REGION=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
# Optional: S3_ENDPOINT, S3_PUBLIC_BASE_URL, S3_FORCE_PATH_STYLE
```

`HOST=127.0.0.1` keeps the API **private to the container** (only Next can call it). Render only publishes `$PORT` (Next). Do **not** create a second public API service.

Use `DATABASE_SSL=false` only for Render’s **internal** Postgres URL.

`npm start` starts the API on port 4000 first, waits until `/health` is ok, then starts Next on Render’s `$PORT`.

If you previously created two services (`it-support-web` and `it-support-api`), delete the extra one. Keep a single service whose Start command is `npm start`.

## First admin

The catalog is empty until an admin writes. On the database:

```sql
INSERT INTO users (name, email, role)
VALUES ('Your Name', 'you@example.com', 'admin');
```

Then open `/en/login/` on the Render URL.

## What not to do

- Two Render services for web and API
- Static Site / `output: 'export'`
- Free web plan if you care about first-load time (it sleeps)
- `next build` while `npm run dev` is running locally

## Check

- `GET https://<service>/en/` → HTML
- `GET https://<service>/health` → `{ "ok": true, "database": "up" }`
- `GET https://<service>/v1/solutions?page=1&limit=20` → JSON
