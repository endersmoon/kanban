# src/hooks/

Custom React hooks.

## use-board-realtime.ts

Subscribes to Postgres changes on `columns` and `cards` tables (filtered by `board_id`) via a Supabase Realtime channel. On any change — and on reconnection — it invalidates the TanStack Query keys `['columns', boardId]`, `['cards', boardId]`, `['board-card-labels', boardId]`, and `['board-card-members', boardId]`.

**Gotcha:** On reconnect (`SUBSCRIBED` fires a second time) it triggers an immediate invalidation to catch any missed events.

```ts
useBoardRealtime(boardId)  // call once in BoardPage
```

## use-board-presence.ts

Tracks which other users are currently viewing the same board using Supabase Presence channels (one channel per `boardId`). Returns an array of `{ id, name, avatar? }` excluding the current user.

```ts
const viewers = useBoardPresence({ boardId, currentUserId, currentUserName })
```

## use-js-loaded.ts

Utility hook — returns `true` once the JS bundle has hydrated. Used to suppress server/flash rendering differences.
