# src/pages/

Top-level route components. Each page maps 1:1 to a route in `App.tsx`.

## Files

| File | Route | Auth |
|------|-------|------|
| `sign-in-page.tsx` | `/sign-in` | Public |
| `sign-up-page.tsx` | `/sign-up` | Public |
| `onboarding-page.tsx` | `/onboarding` | Required |
| `invite-page.tsx` | `/invite/:token` | Required |
| `dashboard-page.tsx` | `/dashboard` | Required |
| `board-page.tsx` | `/boards/:boardId` | Required |

## Conventions

- Pages own their TanStack Query `useQuery` / `useMutation` calls and pass data down to components as props.
- Pages do **not** contain significant JSX — delegate rendering to components in `components/`.

## board-page.tsx

The most complex page. Responsibilities:
- Fetches board, columns, cards, labels, members, comment-counts.
- Mounts `useBoardRealtime` and `useBoardPresence`.
- Handles column drag-and-drop directly (using `kanban-column` MIME type, not via `KanbanBoardProvider`).
- Renders `<Outlet>` for the nested `cards/:cardId` route (CardDetailModal).

## onboarding-page.tsx

Shown to users who have no workspace. Creates a workspace via the `create_workspace_with_owner` RPC, then redirects to `/dashboard`.
