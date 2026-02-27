## Why

There is no existing kanban board application in this repository. We need to build one from scratch that supports real-time multiplayer collaboration — allowing teams to manage work together on shared boards with live updates, without refresh or manual sync.

## What Changes

- New frontend application built with Vite, React, and shadcn/ui
- Supabase as the single backend: PostgreSQL database, Auth, and Realtime
- Workspace model: users belong to a workspace and share boards within it
- Boards contain customizable columns; columns contain draggable cards (powered by the `shadcn-kanban-board` registry component — zero external DnD dependencies)
- Real-time sync across all connected clients using Supabase Realtime
- Presence indicators showing who is currently viewing a board
- Cards support descriptions, due dates, labels, member assignment, and comments
- Docker-based deployment (self-hosted)

## Capabilities

### New Capabilities

- `auth`: User sign-up, sign-in, sign-out, and session management via Supabase Auth. Protects all authenticated routes.
- `workspace-management`: Create and manage a workspace. Invite members by email. Workspace membership gates access to all boards within it.
- `board-management`: Create, rename, and delete boards within a workspace. List all boards the current user has access to.
- `column-management`: Add, rename, reorder, and delete columns within a board.
- `card-management`: Create, edit, move (drag-and-drop between columns and positions), and delete cards. Cards have title, description, due date, and labels.
- `member-assignment`: Assign and unassign workspace members to cards.
- `comments`: Add, edit, and delete threaded comments on cards.
- `realtime-sync`: Broadcast and receive live updates for board, column, and card changes via Supabase Realtime. All connected clients see mutations immediately without polling.
- `presence`: Track and display which workspace members are currently viewing a given board using Supabase Realtime presence channels.

### Modified Capabilities

<!-- None — this is a new application with no existing specs -->

## Impact

**New dependencies:**
- `@supabase/supabase-js` — database, auth, realtime client
- `shadcn/ui` + `tailwindcss` — component library and styling
- `react-router-dom` — client-side routing
- `zod` — schema validation for forms and API responses
- `@tanstack/react-query` — server state management and caching
- `@paralleldrive/cuid2` — stable ID generation (required by kanban component)

**Kanban UI component:**
- Sourced from `shadcn-kanban-board` registry: `npx shadcn@latest add https://shadcn-kanban-board.com/r/kanban.json`
- Pure React, zero DnD library dependencies (no dnd-kit)
- Includes full keyboard controls, screen-reader accessibility, and shadcn/ui theming out of the box

**Infrastructure:**
- Supabase project (self-hosted via Docker or Supabase cloud)
- Row-Level Security (RLS) policies required on all tables to enforce workspace-scoped access
- Docker Compose file for local development and production deployment

**Database tables (high-level):**
- `workspaces`, `workspace_members`
- `boards`, `columns`, `cards`
- `card_members`, `card_comments`
- `labels`, `card_labels`
