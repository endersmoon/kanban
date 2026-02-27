## Context

The app has a working kanban backend (Supabase Auth, RLS, Realtime, Presence) and all CRUD features. The frontend uses Vite + React + shadcn/ui with the `shadcn-kanban-board` registry component for DnD. The current UX has several patterns that differ significantly from classic Trello — the gold standard users expect from a kanban tool. This change is purely frontend/styling with one small additive DB migration (`background_color` on boards). No backend logic changes.

Key constraints:
- The `shadcn-kanban-board` component (`kanban.tsx`) uses native HTML5 Drag and Drop. We will NOT replace it with dnd-kit or another DnD library — that would be a separate change.
- Supabase Realtime and Presence hooks (`useBoardRealtime`, `useBoardPresence`) remain unchanged.
- All existing E2E tests must continue to pass (selectors may need updating).

## Goals / Non-Goals

**Goals:**
- Card detail as a centered modal overlay with URL routing (`/boards/:boardId/cards/:cardId`)
- Full-viewport immersive board layout (no max-width, no border wrapper)
- Clean column headers with contextual "..." dropdown menu
- Compact card tiles with colored label bars, badge row, and bottom-right assignee avatars
- Textarea-based inline card creation and inline column creation
- Replace all `window.confirm()`/`window.prompt()` with shadcn dialogs
- Board tile grid on dashboard with background colors
- Persistent global navigation bar
- Board background color selection and rendering

**Non-Goals:**
- Board background images (Unsplash integration) — future change
- Custom drag overlay/preview (would require replacing the DnD system)
- Dark mode toggle — future change
- Social auth (Google/GitHub sign-in)
- Checklists, attachments, or activity feed within cards — future change
- Touch device / mobile optimization
- Board starring/favorites — future change (keep scope tight)

## Decisions

### 1. Card detail modal using shadcn Dialog

The card detail moves from a fixed `<aside>` side panel to a shadcn `Dialog` component (Radix-based, centered, with backdrop). The Dialog is controlled by react-router: navigating to `/boards/:boardId/cards/:cardId` opens the modal, and closing it navigates back to `/boards/:boardId`.

**Implementation approach:** Add a nested `<Route>` inside the board route in `App.tsx`. The `BoardPage` component renders an `<Outlet />` for the card modal. The `CardDetailModal` component reads `cardId` from `useParams()`, fetches card data, and renders inside a `Dialog`.

**Alternative considered:** shadcn `Sheet` (slide-in panel). Rejected because Trello uses a centered overlay and Sheet would feel like a refined version of the existing side panel rather than a departure from it.

### 2. Full-viewport board layout

Remove the current `max-w-[90rem] p-6` container and `rounded-xl border bg-sidebar/30` board wrapper. The board page becomes a flex column: `GlobalNavbar` (fixed height) → `BoardHeader` → board content (flex-grow, overflow-x-auto for columns). Delete `App.css` entirely (it contains leftover Vite template styles including `#root { max-width: 1280px }` that constrain layout).

The two-column grid (`grid-cols-[1fr_20rem]`) is removed since the card detail is now a modal, not a side panel.

**Alternative considered:** Keep a slight margin (8px) on the sides. Rejected — Trello goes fully edge-to-edge and the extra margin adds nothing on desktop. The board already has inner padding from column spacing.

### 3. Column menu via shadcn DropdownMenu

Replace the three always-visible buttons (← → Delete) in each column header with a single "..." icon button that opens a `DropdownMenu`. Menu items: Rename column, Move left, Move right, separator, Delete column (destructive). The delete action opens a `AlertDialog` for confirmation instead of `window.confirm()`.

Card count is shown as a subtle `Badge` or plain text next to the column title.

**Alternative considered:** Keep arrow buttons but hide them behind hover. Rejected — a dropdown menu is the established pattern (Trello, Jira, Notion) and avoids visual clutter entirely.

### 4. Compact card tiles with colored label bars

Labels change from rounded-full text pills to small colored rectangles (bars) — 40px wide, 8px tall, rounded-sm, no text. This matches Trello's default label view. Clicking a label bar on the tile is not interactive (labels are toggled from the card detail modal).

Badge row below the title shows: description indicator (align-left icon, only if card has non-empty description), comment count (message-square icon + count, only if > 0). Due date moves into the badge row as a small chip.

Assignee avatars move to the bottom-right corner of the card, using shadcn `Avatar` with initials fallback. Max 3 + "+N".

Card padding reduces from `p-3` to `px-3 py-2` for tighter density.

### 5. Inline card and column creation

**Card creation:** Replace `<Input>` in the column footer with `<Textarea>` (auto-resize). Enter submits, Shift+Enter inserts newline, Escape cancels. The "Add card" button toggles the textarea visibility (like Trello's "+ Add a card").

**Column creation:** Replace `window.prompt()` + header button with an `AddColumnPlaceholder` component rendered after the last column in the horizontal scroll. It looks like a translucent "Add another list" button. Clicking it expands to an inline form with an Input + "Add list" button + X to cancel.

### 6. Board background colors

Add a `background_color` column (nullable text, default null) to the `boards` table via a new Supabase migration. Provide a preset palette of 9 colors (matching Trello's board colors: blue, orange, green, red, purple, pink, lime, sky, gray). The `BoardHeader` includes a color-picker popover (using shadcn `Popover`) accessible from the board menu.

The board page applies `style={{ backgroundColor }}` on the outermost wrapper div. Column backgrounds become slightly transparent (`bg-sidebar/90`) to blend with the board background. When no color is set, the default is a neutral light gray (`#f1f2f4`, matching Trello's default).

### 7. Global navigation bar

A `GlobalNavbar` component renders at the top of all authenticated pages. Height: 44px (matching Trello). Contents: AppLogo (left), "Boards" link (navigates to dashboard), spacer, user email/avatar + sign-out dropdown (right).

The navbar uses `bg-slate-900 text-white` for a dark top bar (Trello-like). The sign-out button moves from the dashboard header into the navbar's user menu dropdown.

The `BoardPage` no longer needs a "Back to dashboard" link since the navbar provides persistent navigation.

**Implementation:** Create an `AuthenticatedLayout` wrapper that renders `GlobalNavbar` + `<Outlet />`. Wrap all authenticated routes with this layout in `App.tsx`.

### 8. Dashboard board grid

Replace the flat `<ul>` board list with a responsive grid of `BoardCard` tiles. Each tile is ~200px wide, ~100px tall, shows the board name in white text over the board's background color (or a default gradient). Hover effect: slight brightness increase.

"Create new board" is a tile-shaped button in the grid that opens a `Dialog` with a name input and color picker. The current inline `<form>` is replaced.

Workspace settings (member list, invite link, label management) move into a collapsible section or separate `/settings` page — they currently clutter the dashboard alongside boards.

### 9. AlertDialog for all confirmations

Replace every `window.confirm()` call with a `ConfirmDialog` component wrapping shadcn `AlertDialog`. The component accepts `title`, `description`, `confirmLabel`, `onConfirm` props and renders a proper styled confirmation modal.

Locations to replace:
- Delete board (dashboard-page.tsx)
- Delete column (board-page.tsx)
- Delete card (board-page.tsx / card detail modal)
- Delete comment (board-page.tsx / card detail modal)

## Risks / Trade-offs

- **E2E test breakage:** The Playwright tests use selectors like `getByLabel('Todo')`, `getByLabel('In Progress')`, and `getByRole('button', { name: 'Add card' })`. The layout restructuring will likely break these selectors. → Mitigation: update selectors in tests as part of the implementation tasks.

- **Board page complexity:** `board-page.tsx` is already ~1100 lines. This change will extract significant chunks into new components (`BoardHeader`, `CardDetailModal`, `ColumnMenu`, etc.), which actually reduces its size. But during implementation there's a risk of regressions. → Mitigation: implement component extraction first, then restyle.

- **Card detail modal + Realtime:** When a card detail modal is open and another user modifies the same card, the modal needs to reflect the update. Since we use TanStack Query + Realtime invalidation, this should work automatically — the card query re-fetches on invalidation. → Mitigation: verify this in E2E tests.

- **Board background color contrast:** White text on some background colors may have poor contrast. → Mitigation: use the board header with a semi-transparent dark overlay, similar to Trello's approach.

- **Column transparency on colored backgrounds:** Columns with `bg-sidebar/90` may look odd on some board colors. → Mitigation: test all 9 preset colors and adjust opacity if needed.

## Open Questions

- Should workspace settings move to a separate `/settings` route or remain on the dashboard as a collapsible section? Lean toward separate route for cleanliness.
- Should the card detail modal be a full-width overlay (Trello-style, ~768px max) or smaller? Lean toward 768px max-width to match Trello.
