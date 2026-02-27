# src/lib/

Core data layer and utilities.

## Files

| File | Purpose |
|------|---------|
| `workspace-api.ts` | **All Supabase CRUD** — plain async functions consumed by TanStack Query hooks in pages/components |
| `app-types.ts` | App-level domain types: `Workspace`, `Board`, `Column`, `Card`, `Label`, `CardComment`, `WorkspaceMember` |
| `board-utils.ts` | `nextPosition(values)` and `midpointPosition(before, after)` for ordering cards/columns |
| `utils.ts` | `cn()` — Tailwind class merge helper (clsx + tailwind-merge) |
| `supabase/` | Supabase client singleton and generated DB types |

## workspace-api.ts Conventions

- Every export is a plain `async function` (no hooks, no side effects).
- Throws `new Error(error.message)` on Supabase errors.
- `rebalanceColumnCardPositions(boardId, columnId)` re-spaces positions to 1000-step intervals when the midpoint gap falls below 0.001 — call it after a move if needed.
- Workspace RPCs (`create_workspace_with_owner`, `accept_workspace_invite`, `get_workspace_members_with_email`) are used for operations requiring elevated DB permissions.

## board-utils.ts Positioning

```ts
nextPosition([1000, 2000])          // → 3000  (append)
midpointPosition(1000, 2000)        // → 1500  (insert between)
midpointPosition(undefined, 1000)   // → 0     (insert before first)
midpointPosition(1000, undefined)   // → 2000  (append after)
```

## app-types.ts vs supabase/types.ts

- `app-types.ts` — lean domain types used throughout the app (no Supabase internals).
- `supabase/types.ts` — auto-generated from the DB schema; contains `Database`, `Tables<>`, `TablesInsert<>`, `TablesUpdate<>` helpers. **Do not edit by hand** — regenerate with `npx supabase gen types typescript`.
