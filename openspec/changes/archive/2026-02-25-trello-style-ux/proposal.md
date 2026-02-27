## Why

The current UI is functional but feels like a developer prototype: cards open in a fixed side panel that permanently consumes screen space, the board sits inside a bordered container instead of filling the viewport, columns have cluttered headers with exposed arrow/delete buttons, native `window.confirm()`/`window.prompt()` dialogs break the design language, labels render as text pills instead of compact color bars, and the dashboard shows boards as a plain text list. Classic Trello established the gold standard for kanban UX — full-page immersive boards, card detail as a modal overlay, compact card tiles, clean column headers with contextual menus, and a board grid dashboard. Aligning with these patterns will make the product immediately familiar and usable.

## What Changes

- **Card detail: side panel → modal overlay** — replace the permanently visible `<aside>` panel with a centered Dialog modal that opens on card click, dismisses on Escape/backdrop click, and routes to `/boards/:boardId/cards/:cardId`
- **Board layout: full viewport** — remove max-width constraints, border wrapper, and padding so the board fills the entire screen edge-to-edge; delete leftover `App.css` root constraints
- **Board header: Trello-style** — inline-editable board name, presence avatars, board menu dropdown; remove the "Back to dashboard" link in favor of a persistent global navbar
- **Column header: contextual menu** — replace exposed Delete + arrow buttons with a "..." DropdownMenu containing rename, move left/right, and delete actions; show card count badge
- **Card tiles: compact density** — labels as colored bars (not text pills), badge row for comment count and description indicator, assignee avatars bottom-right, tighter padding
- **Inline card creation: textarea** — replace single-line Input with a multi-line textarea; Enter to submit, Shift+Enter for newline
- **Inline column creation** — replace `window.prompt()` with an "Add another list" placeholder at the end of the column row that expands to an inline form
- **Replace native browser dialogs** — replace all `window.confirm()`/`window.prompt()` calls with shadcn AlertDialog/Dialog components
- **Dashboard: board grid** — replace the text list with colored board tiles in a responsive grid; separate workspace settings into its own section
- **Global navigation bar** — persistent top navbar with app logo, boards link, and user menu across all authenticated pages
- **Board backgrounds** — add board background color selection (stored in DB, applied as CSS on the board page)

## Capabilities

### New Capabilities
- `board-backgrounds`: Board background color persistence, selection UI, and rendering on the board page
- `global-navigation`: Persistent app-wide top navigation bar with logo, boards link, user menu, and sign-out

### Modified Capabilities
- `card-management`: Card detail changes from side panel to modal overlay with URL routing; card tiles change to compact layout with colored label bars, badge row, and repositioned assignee avatars; inline card creation changes from Input to textarea
- `column-management`: Column header changes from exposed buttons to contextual dropdown menu; column creation changes from `window.prompt()` to inline form; card count shown in header
- `board-management`: Board listing on dashboard changes from text list to colored tile grid; board header reworked with inline name editing and board menu; board acquires background color field and selection UI
- `comments`: Comment count badge displayed on card tiles on the board (new display requirement for the card tile, not the comment thread itself)

## Impact

**New shadcn components to install:** `dialog`, `alert-dialog`, `dropdown-menu`, `popover`, `avatar`, `badge`, `scroll-area`, `separator`

**Files with major changes:**
- `app/src/pages/board-page.tsx` — board layout, header, column rendering, card tiles, card detail modal (replaces side panel)
- `app/src/pages/dashboard-page.tsx` — board grid, workspace settings separation
- `app/src/App.tsx` — nested route for card detail modal, global nav wrapper
- `app/src/App.css` — delete or gut leftover Vite template styles
- `app/src/index.css` — theme adjustments for board backgrounds, denser spacing

**New components:**
- `BoardHeader`, `CardDetailModal`, `ColumnMenu`, `InlineCardCreator`, `AddColumnPlaceholder`, `BoardCard`, `GlobalNavbar`, `AppLogo`, `ConfirmDialog`, `BoardBackgroundPicker`

**Database migration:**
- Add `background_color text` column to `boards` table

**No breaking API changes.** All existing Supabase queries continue to work. The board background color is additive (nullable column).
