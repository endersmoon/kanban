## Context

This is a greenfield multiplayer kanban board application. There is no existing codebase to migrate — every decision starts from scratch. The application needs to support real-time collaboration across multiple users within a shared workspace, with Supabase as the sole backend (database, auth, realtime). The frontend is a Vite + React SPA. Deployment is Docker self-hosted.

The kanban board UI component is sourced from the `shadcn-kanban-board` registry rather than built from scratch, giving us an accessible, keyboard-navigable, shadcn-themed drag-and-drop board with no extra DnD library dependencies.

## Goals / Non-Goals

**Goals:**
- Single-page React app that works fully client-side (no SSR)
- Supabase Auth for sign-up, sign-in, session management
- Workspace-scoped data access enforced by Supabase Row-Level Security
- Real-time board updates via Supabase Realtime (postgres_changes)
- Live presence (who is viewing the board) via Supabase Realtime presence channels
- Drag-and-drop for cards and columns using the `shadcn-kanban-board` component
- Docker Compose for local dev and production self-hosting
- Type-safe data access with generated Supabase types

**Non-Goals:**
- SSR or server-side rendering (Vite SPA only)
- Multiple workspaces per user (v1: one workspace per user/invite flow)
- File attachments on cards
- Notification emails or push notifications
- Mobile-native app
- Offline support

## Decisions

### 1. Vite + React SPA (not React Router v7 / Next.js)

The `shadcn-kanban-board` repo is built on React Router v7 with SSR, but that introduces server complexity that conflicts with a clean Supabase direct-client architecture. A Vite SPA is simpler to Docker-ize (just `nginx` serving static files), easier to reason about for realtime subscriptions, and has no server to maintain.

**Alternative considered:** React Router v7 (from the template repo) — rejected because SSR + Supabase Realtime is awkward; session management is more complex server-side; Docker image is heavier.

### 2. Supabase direct client (no API gateway)

The frontend calls Supabase directly via `@supabase/supabase-js`. All access control is enforced via Row-Level Security policies in Postgres. This eliminates the need for a Bun/Node API server entirely.

**Alternative considered:** Custom API server (Bun/Express) proxying Supabase — rejected because RLS makes it redundant for this use case. All business rules (workspace membership, board ownership) can be expressed as RLS policies. An API server adds latency and deployment complexity with no meaningful benefit at this scale.

### 3. Supabase Auth (not Clerk)

Supabase Auth integrates natively with RLS — `auth.uid()` is available in every policy. JWT tokens are automatically included in every Supabase client request. No token forwarding configuration needed.

**Alternative considered:** Clerk — rejected because it requires configuring JWT templates and verifying tokens manually in RLS policies. Extra service, extra cost, more surface area.

### 4. Supabase Realtime for sync and presence

Two Realtime features are used:
- **`postgres_changes`**: Subscribes to INSERT/UPDATE/DELETE on `boards`, `columns`, `cards`, `card_comments` tables. All connected clients receive mutations immediately.
- **Presence channels**: Each board has a presence channel. When a user opens a board, they join the channel and broadcast their identity. The UI shows avatars of currently active viewers.

**Alternative considered:** Polling — rejected, adds latency and unnecessary DB load. WebSocket relay server — rejected, redundant given Supabase Realtime handles this.

### 5. TanStack Query for client state

TanStack Query manages server state (fetching, caching, invalidation). Supabase Realtime events trigger `queryClient.invalidateQueries()` to keep the cache fresh. This avoids manual state management while keeping the UI reactive.

**Alternative considered:** Zustand + manual cache — rejected, more boilerplate. SWR — reasonable alternative but TanStack Query has better devtools and more control over cache invalidation strategies.

### 6. `shadcn-kanban-board` component (registry install)

The kanban board UI is installed via:
```
npx shadcn@latest add https://shadcn-kanban-board.com/r/kanban.json
```
This gives us `KanbanBoard`, `KanbanBoardColumn`, `KanbanCard`, drag-and-drop, keyboard navigation, and ARIA announcements with zero additional DnD library dependencies. The component integrates with our shadcn/ui theme automatically.

**Alternative considered:** Building DnD from scratch with dnd-kit — rejected, the registry component is production-ready and accessible out of the box.

### 7. Position ordering via float/fractional indexing

Cards and columns store a `position` field (float). Moving a card between two positions sets its position to the midpoint. This avoids rewriting position integers for every sibling on reorder.

When positions collapse (midpoint too small to represent), a background rebalance reassigns evenly spaced integers. This is rare in practice.

**Alternative considered:** Integer ordering with full sibling rewrite — simpler but causes N updates per move, which is noisy for Realtime subscribers.

### 8. Docker Compose deployment

Two services:
- `app`: nginx serving the Vite static build
- `supabase`: Self-hosted Supabase stack (or point at Supabase cloud — same client config)

For local dev: `vite dev` + Supabase local via `supabase start` (Supabase CLI).

### 9. Database schema design

```
workspaces           id, name, created_by, created_at
workspace_members    workspace_id, user_id, role (owner|member), joined_at
boards               id, workspace_id, name, created_by, created_at
columns              id, board_id, name, position, created_at
cards                id, column_id, board_id, title, description, due_date, position, created_at, created_by
card_members         card_id, user_id
card_comments        id, card_id, user_id, body, created_at, updated_at
labels               id, workspace_id, name, color
card_labels          card_id, label_id
```

All tables have RLS enabled. The core policy pattern:
- A user can access a row if they are a member of the workspace that owns the board the row belongs to.

## Risks / Trade-offs

- **Realtime subscription limits**: Supabase free/self-hosted plans have concurrent connection limits. At scale, presence + postgres_changes per board could be costly. → Mitigation: unsubscribe on board unmount; only subscribe to the active board.

- **Fractional position drift**: Float midpoints will eventually lose precision with many reorders. → Mitigation: implement rebalance trigger when gap < 0.001; alternatively switch to a string-based lexicographic ordering library (e.g. `fractional-indexing`) at that point.

- **RLS complexity**: Workspace-scoped policies require joins (e.g. a card policy must join through `columns` → `boards` → `workspace_members`). These can be slow without proper indexes. → Mitigation: index `workspace_members(workspace_id, user_id)`, `boards(workspace_id)`, `columns(board_id)`, `cards(column_id)`.

- **Optimistic updates vs. Realtime conflicts**: TanStack Query optimistic updates + Realtime invalidation can cause double-renders. → Mitigation: use `onSuccess` invalidation only (no manual cache writes), let Realtime be the source of truth.

- **Self-hosted Supabase complexity**: Running Supabase self-hosted via Docker Compose requires managing multiple containers (Postgres, GoTrue, Realtime, PostgREST, Storage). → Mitigation: document compose setup clearly; for simpler deployments, Supabase cloud is a drop-in replacement with the same client config.

## Open Questions

- Should workspace invites be email-based (requires SMTP config) or link-based (simpler)? Lean toward link-based for v1.
- Should labels be workspace-scoped (shared across boards) or board-scoped? Proposal assumes workspace-scoped.
- Should card position be absolute (global float) or relative (per-column integer)? Per-column float is simpler and chosen above.
