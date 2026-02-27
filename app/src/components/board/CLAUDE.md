# src/components/board/

UI components used exclusively on the board page (`/boards/:boardId`).

## Files

| File | Purpose |
|------|---------|
| `board-header.tsx` | Title, background-color picker, board menu, presence avatars |
| `board-background-picker.tsx` | Color swatch grid; emits selection back to `BoardPage` |
| `add-column-placeholder.tsx` | "Add column" button/input shown after the last column |
| `column-menu.tsx` | Dropdown menu for a column (rename, delete) |
| `card-detail-modal.tsx` | Full card editor; rendered as a nested `<Outlet>` route (`/boards/:boardId/cards/:cardId`) |

## Key Pattern: Card Detail as Nested Route

`CardDetailModal` is mounted via a child route so the board underneath stays mounted and live. Opening a card pushes `cards/:cardId` onto the URL; closing pops it. The modal reads `cardId` from `useParams()` and fetches its own data.

## Data Flow

All components call functions from `@/lib/workspace-api` via TanStack Query mutations. On success, they call `queryClient.invalidateQueries` — never mutate local state directly.
