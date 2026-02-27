# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start local Supabase (required before dev)
npx supabase start

# Dev server
npm run dev

# Type-check + build
npm run build

# Lint
npm run lint

# Format
npm run format

# E2E tests (requires Supabase running; starts dev server automatically)
npm run test:e2e

# Run a single e2e test file
npx playwright test tests/e2e/kanban.spec.ts
```

Environment: create `app/.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Get keys from `npx supabase status`.

## Architecture

**Stack:** React 19 + Vite + TypeScript, Tailwind v4, shadcn/ui, TanStack Query v5, React Router v7, Supabase (Auth + Postgres + Realtime), Playwright e2e.

**Path aliases:** Both `@/` and `~/` resolve to `src/`.

### Data layer

All Supabase CRUD lives in `src/lib/workspace-api.ts`. It exports plain async functions (no hooks) that components consume via TanStack Query `useQuery`/`useMutation`. The Supabase client singleton is at `src/lib/supabase/client.ts`. Generated DB types are in `src/lib/supabase/types.ts`. App-level domain types (not tied to Supabase internals) are in `src/lib/app-types.ts`.

### State management

TanStack Query is the sole remote state layer. Query keys follow a convention:
- `['board', boardId]`
- `['columns', boardId]`
- `['cards', boardId]`
- `['board-card-labels', boardId]`
- `['board-card-members', boardId]`
- `['comment-counts', boardId]`

Mutations call `queryClient.invalidateQueries` on success to refresh dependent queries. No optimistic updates are used.

### Real-time

`src/hooks/use-board-realtime.ts` subscribes to Postgres changes on `columns` and `cards` tables (filtered by `board_id`) via a Supabase Realtime channel. On any change it invalidates the relevant TanStack Query keys, triggering re-fetches. This drives the multiplayer experience.

`src/hooks/use-board-presence.ts` uses Supabase Presence channels (per board) to track which users are currently viewing a board. The `BoardPage` passes this to `BoardHeader` for avatar display.

### Positioning / ordering

Cards and columns are ordered by a numeric `position` field. `src/lib/board-utils.ts` provides:
- `nextPosition(values)` — appends at max + 1000
- `midpointPosition(before, after)` — midpoint for insertion between two items

When the gap between adjacent positions falls below 0.001, `rebalanceColumnCardPositions` (in workspace-api) re-spaces them at 1000-step intervals to prevent precision loss.

### Auth

`src/contexts/auth-context.tsx` wraps the app in an `AuthProvider` that maintains the Supabase session via `onAuthStateChange`. The `useAuth()` hook exposes `{ user, session, loading }`. `src/components/auth/protected-route.tsx` gates authenticated routes.

### Routing

Routes are defined in `src/App.tsx`. The board page uses a nested route (`/boards/:boardId/cards/:cardId`) so `CardDetailModal` renders as an `<Outlet />` overlay without unmounting the board.

### Kanban DnD

`src/components/kanban.tsx` is a self-contained HTML5 Drag-and-Drop kanban primitives library. It uses a context (`KanbanBoardProvider`) with a monitor pattern to broadcast DnD events to listeners. Cards transfer data via `DataTransfer` using the `kanban-board-card` MIME type. Column dragging is implemented directly in `BoardPage` using a separate `kanban-column` MIME type. The component also handles keyboard accessibility (arrow keys to move cards).

### Database schema

Workspaces → Boards → Columns → Cards. Cross-cutting tables: `card_labels` (many-to-many Cards ↔ Labels), `card_members` (many-to-many Cards ↔ Users), `card_comments`. Labels are workspace-scoped. Row-level security policies are in `supabase/migrations/`. Workspace RPCs (`create_workspace_with_owner`, `accept_workspace_invite`, `get_workspace_members_with_email`) handle operations that require elevated permissions.

### E2E tests

Tests live in `tests/e2e/`. Playwright config (`playwright.config.ts`) starts the Vite dev server at port 4173 if not already running and expects local Supabase at `http://127.0.0.1:54321`. Tests run serially (1 worker) to avoid Supabase state conflicts.

### Docker

`Dockerfile` + `docker-compose.yml` build a production nginx container serving the SPA at `http://localhost:8080`. `nginx.conf` routes all requests to `index.html` for client-side routing.
