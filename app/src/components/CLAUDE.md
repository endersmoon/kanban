# src/components/

React components, organised by feature area.

## Subdirectories

| Dir | Contents |
|-----|---------|
| `auth/` | `ProtectedRoute` — auth gate using React Router `<Outlet>` |
| `board/` | Board-specific UI: header, column menu, card detail modal, background picker |
| `dashboard/` | Dashboard UI: board card tile, create-board dialog |
| `ui/` | shadcn/ui primitives — **do not edit manually** |

## Shared Components (top-level)

| File | Purpose |
|------|---------|
| `kanban.tsx` | Self-contained HTML5 DnD kanban primitives library; exports `KanbanBoardProvider`, `KanbanBoard`, `KanbanBoardColumn`, `KanbanBoardCard`, etc. |
| `authenticated-layout.tsx` | Shell layout (navbar + `<Outlet>`) for all authenticated routes |
| `global-navbar.tsx` | Top navigation bar |
| `presence-avatars.tsx` | Renders live viewer avatars (fed by `useBoardPresence`) |
| `confirm-dialog.tsx` | Generic destructive-action confirmation dialog |
| `app-logo.tsx` | Brand logo |

## Conventions

- Components are plain `.tsx` files — no barrel `index.ts` files.
- Import from `@/components/<path>` (not relative) from other directories.
- `kanban.tsx` is intentionally self-contained; do not split it.
