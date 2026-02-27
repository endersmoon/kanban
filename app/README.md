# Multiplayer Kanban App

Vite + React + shadcn/ui kanban board with Supabase Auth, Postgres, Realtime, labels, assignees, and comments.

## Environment Variables

Create `app/.env.local`:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

For local Supabase, get keys from:

```
npx supabase status
```

## Local Development

```
npm install
npx supabase start
npm run dev
```

## Build & Lint

```
npm run lint
npm run build
```

## Docker

Build and run with nginx serving the SPA:

```
docker compose up --build -d
```

App runs on `http://localhost:8080`.

To stop:

```
docker compose down
```
