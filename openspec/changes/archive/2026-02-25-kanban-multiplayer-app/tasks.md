## 1. Project Setup

- [x] 1.1 Scaffold Vite + React + TypeScript project (`npm create vite@latest`)
- [x] 1.2 Install and configure Tailwind CSS v4
- [x] 1.3 Install and initialise shadcn/ui (`npx shadcn@latest init`)
- [x] 1.4 Install core dependencies: `@supabase/supabase-js`, `@tanstack/react-query`, `react-router-dom`, `zod`, `@paralleldrive/cuid2`
- [x] 1.5 Install kanban board component: `npx shadcn@latest add https://shadcn-kanban-board.com/r/kanban.json` and `use-js-loaded`
- [x] 1.6 Set up path aliases in `vite.config.ts` and `tsconfig.json` (`@/` → `src/`)
- [x] 1.7 Create `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` placeholders
- [x] 1.8 Set up ESLint and Prettier configs

## 2. Supabase Project & Database

- [x] 2.1 Initialise Supabase locally with `supabase init` and `supabase start`
- [x] 2.2 Create migration: `workspaces` table (`id`, `name`, `created_by`, `created_at`)
- [x] 2.3 Create migration: `workspace_members` table (`workspace_id`, `user_id`, `role`, `joined_at`)
- [x] 2.4 Create migration: `boards` table (`id`, `workspace_id`, `name`, `created_by`, `created_at`)
- [x] 2.5 Create migration: `columns` table (`id`, `board_id`, `name`, `position`, `created_at`)
- [x] 2.6 Create migration: `cards` table (`id`, `column_id`, `board_id`, `title`, `description`, `due_date`, `position`, `created_at`, `created_by`)
- [x] 2.7 Create migration: `card_members` table (`card_id`, `user_id`)
- [x] 2.8 Create migration: `card_comments` table (`id`, `card_id`, `user_id`, `body`, `created_at`, `updated_at`)
- [x] 2.9 Create migration: `labels` table (`id`, `workspace_id`, `name`, `color`)
- [x] 2.10 Create migration: `card_labels` table (`card_id`, `label_id`)
- [x] 2.11 Add indexes: `workspace_members(workspace_id, user_id)`, `boards(workspace_id)`, `columns(board_id)`, `cards(column_id)`, `cards(board_id)`
- [x] 2.12 Enable RLS on all tables
- [x] 2.13 Write RLS policies for `workspaces` (members can read; owner can update/delete)
- [x] 2.14 Write RLS policies for `workspace_members` (members can read their workspace's members)
- [x] 2.15 Write RLS policies for `boards` (workspace members can CRUD)
- [x] 2.16 Write RLS policies for `columns` and `cards` (workspace members via board join can CRUD)
- [x] 2.17 Write RLS policies for `card_members`, `card_comments`, `card_labels` (workspace members can CRUD)
- [x] 2.18 Generate TypeScript types: `supabase gen types typescript --local > src/lib/supabase/types.ts`

## 3. Supabase Client & Auth Foundation

- [x] 3.1 Create `src/lib/supabase/client.ts` — initialise Supabase client from env vars
- [x] 3.2 Create `AuthContext` (`src/contexts/auth-context.tsx`) — provide `user`, `session`, `loading` via `onAuthStateChange`
- [x] 3.3 Wrap app in `AuthProvider` and `QueryClientProvider` in `main.tsx`
- [x] 3.4 Create `ProtectedRoute` component that redirects unauthenticated users to `/sign-in`
- [x] 3.5 Set up `react-router-dom` routes: `/sign-in`, `/sign-up`, `/onboarding`, `/dashboard`, `/boards/:boardId`

## 4. Auth UI

- [x] 4.1 Build `SignUpPage` — email/password form with Zod validation, calls `supabase.auth.signUp()`
- [x] 4.2 Build `SignInPage` — email/password form with Zod validation, calls `supabase.auth.signInWithPassword()`
- [x] 4.3 Handle sign-in redirect to `/dashboard` on success
- [x] 4.4 Handle duplicate email and invalid credentials errors with user-facing messages
- [x] 4.5 Add sign-out button (calls `supabase.auth.signOut()`, redirects to `/sign-in`)
- [x] 4.6 Implement session persistence check on app load (show loading state while session resolves)

## 5. Workspace Management

- [x] 5.1 Build `OnboardingPage` — shown when authenticated user has no workspace; form to create first workspace
- [x] 5.2 Implement `createWorkspace` mutation — inserts `workspaces` + `workspace_members` (role: owner) in a transaction
- [x] 5.3 Redirect to `/dashboard` after workspace creation
- [x] 5.4 Build workspace settings page/panel — show workspace name, member list
- [x] 5.5 Implement invite link generation — store a token in `workspaces` or a separate `workspace_invites` table, generate shareable URL
- [x] 5.6 Build invite acceptance route (`/invite/:token`) — creates `workspace_members` record for authenticated user, redirects to dashboard
- [x] 5.7 Handle already-member case on invite acceptance (no duplicate insert)

## 6. Board Management

- [x] 6.1 Build `DashboardPage` — fetches and lists all boards for the user's workspace
- [x] 6.2 Implement empty state on dashboard when no boards exist
- [x] 6.3 Build "New Board" dialog/form with Zod validation
- [x] 6.4 Implement `createBoard` mutation — inserts board, navigates to `/boards/:boardId`
- [x] 6.5 Implement board rename (inline edit or dialog)
- [x] 6.6 Implement board delete with confirmation dialog (cascades via DB foreign keys)

## 7. Board View & Column Management

- [x] 7.1 Build `BoardPage` — fetches board, columns (ordered by position), and cards
- [x] 7.2 Render columns and cards using `KanbanBoard` component from registry
- [x] 7.3 Implement "Add column" control — inserts column with position = max + 1
- [x] 7.4 Implement inline column rename (edit on click, save on blur/Enter)
- [x] 7.5 Implement column delete with confirmation (cascades cards)
- [x] 7.6 Implement column drag-to-reorder — update `position` to fractional midpoint on drop
- [x] 7.7 Wire up keyboard reorder for columns via kanban component's DnD hooks

## 8. Card Management

- [x] 8.1 Implement "Add card" control per column — inserts card with position = max + 1 in column
- [x] 8.2 Implement card drag-and-drop between columns and within column — update `column_id` and `position` on drop
- [x] 8.3 Build `CardDetailPanel` (slide-over or modal) — shows all card fields
- [x] 8.4 Implement card title inline edit
- [x] 8.5 Implement card description edit (textarea, save on blur)
- [x] 8.6 Implement due date picker — set/clear `due_date`
- [x] 8.7 Display due date on card tile (highlight if overdue)
- [x] 8.8 Implement card delete with confirmation (cascades via DB)
- [x] 8.9 Implement fractional position rebalance utility — called when gap < 0.001

## 9. Labels

- [x] 9.1 Build label management UI in workspace settings — create/rename/delete labels with colour picker
- [x] 9.2 Implement label picker on card detail — shows workspace labels, toggles `card_labels`
- [x] 9.3 Display label chips on card tile on the board

## 10. Member Assignment

- [x] 10.1 Build assignee picker on card detail — lists workspace members, toggles `card_members`
- [x] 10.2 Prevent duplicate assignment (upsert or check before insert)
- [x] 10.3 Display assignee avatars on card tile (max 3 + "+N" overflow)

## 11. Comments

- [x] 11.1 Build comment thread section in `CardDetailPanel` — fetches `card_comments` ordered by `created_at`
- [x] 11.2 Implement add comment form with empty-body validation
- [x] 11.3 Implement edit comment (own only) — inline edit, save on confirm
- [x] 11.4 Implement delete comment (own only) — with confirmation
- [x] 11.5 Show "edited" indicator on updated comments
- [x] 11.6 Display author avatar/name and relative timestamp on each comment

## 12. Realtime Sync

- [x] 12.1 Create `useBoardRealtime` hook — subscribes to `postgres_changes` for `columns` and `cards` on the active board
- [x] 12.2 On INSERT/UPDATE/DELETE event, call `queryClient.invalidateQueries` for the affected board query key
- [x] 12.3 Subscribe hook on `BoardPage` mount, unsubscribe on unmount
- [x] 12.4 Handle Realtime reconnect — re-subscribe and invalidate board query on channel reconnect event

## 13. Presence

- [x] 13.1 Create `useBoardPresence` hook — joins presence channel for the board on mount, calls `channel.track()` with current user info
- [x] 13.2 Listen for `presence` sync/join/leave events and maintain a local list of active viewers
- [x] 13.3 Untrack and unsubscribe on board unmount
- [x] 13.4 Build `PresenceAvatars` component — displays up to 5 avatars in board header, excludes current user, shows "+N" for overflow

## 14. Docker & Deployment

- [x] 14.1 Write `Dockerfile` — multi-stage: `node` build stage runs `vite build`, `nginx` stage serves `dist/`
- [x] 14.2 Write `nginx.conf` — serve SPA with fallback to `index.html` for client-side routing
- [x] 14.3 Write `docker-compose.yml` — `app` service (nginx + built frontend), `supabase` service or env vars pointing to Supabase cloud
- [x] 14.4 Document required environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) in README
- [x] 14.5 Verify `docker compose up` builds and serves the app correctly

## 15. Polish & QA

- [x] 15.1 Add loading skeletons for board, column, and card fetch states
- [x] 15.2 Add error boundary / error states for failed fetches
- [x] 15.3 Verify all RLS policies — attempt cross-workspace data access and confirm it is blocked
- [x] 15.4 Test keyboard navigation end-to-end (add card, move card, move column via keyboard)
- [x] 15.5 Test realtime sync with two browser sessions open on the same board
- [x] 15.6 Test presence with two browser sessions — verify join/leave updates
- [x] 15.7 Verify Docker build and production nginx serving
