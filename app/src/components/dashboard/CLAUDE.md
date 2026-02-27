# src/components/dashboard/

UI components used on the dashboard page (`/dashboard`).

## Files

| File | Purpose |
|------|---------|
| `board-card.tsx` | Tile representing a single board; shows name, background color, links to `/boards/:boardId` |
| `create-board-dialog.tsx` | Modal form to create a new board (name + background color) |

## Data Flow

`DashboardPage` owns the TanStack Query `useQuery`/`useMutation` calls; these components receive data and callbacks as props.
