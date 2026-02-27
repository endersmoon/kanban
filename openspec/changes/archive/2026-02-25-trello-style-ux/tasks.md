## 1. Install Dependencies & Cleanup

- [x] 1.1 Install shadcn components: `npx shadcn@latest add dialog alert-dialog dropdown-menu popover avatar badge scroll-area separator`
- [x] 1.2 Delete `app/src/App.css` entirely (leftover Vite template styles constraining layout)
- [x] 1.3 Remove the `App.css` import from `app/src/main.tsx` or `app/src/App.tsx`
- [x] 1.4 Add `lucide-react` icons needed: `MoreHorizontal`, `AlignLeft`, `MessageSquare`, `Calendar`, `X`, `Plus`

## 2. Database Migration — Board Background Color

- [x] 2.1 Create migration: `alter table public.boards add column background_color text;`
- [x] 2.2 Update `app/src/lib/app-types.ts` — add `background_color: string | null` to `Board` type
- [x] 2.3 Update `getBoard`, `getBoards`, `createBoard` API functions in `workspace-api.ts` to include `background_color`
- [x] 2.4 Regenerate Supabase TypeScript types: `npx supabase gen types typescript --local`

## 3. Reusable Components — ConfirmDialog

- [x] 3.1 Create `app/src/components/confirm-dialog.tsx` — wraps shadcn `AlertDialog` with `title`, `description`, `confirmLabel`, `variant`, `onConfirm` props
- [x] 3.2 Replace `window.confirm()` for delete board in `dashboard-page.tsx` with `ConfirmDialog`
- [x] 3.3 Replace `window.confirm()` for delete column in `board-page.tsx` with `ConfirmDialog`
- [x] 3.4 Replace `window.confirm()` for delete card in `board-page.tsx` with `ConfirmDialog`
- [x] 3.5 Replace `window.confirm()` for delete comment in `board-page.tsx` with `ConfirmDialog`

## 4. Global Navigation Bar

- [x] 4.1 Create `app/src/components/app-logo.tsx` — app name/logo that links to `/dashboard`
- [x] 4.2 Create `app/src/components/global-navbar.tsx` — 44px dark top bar with logo left, "Boards" link, user email + sign-out dropdown right (using shadcn DropdownMenu)
- [x] 4.3 Create `app/src/components/authenticated-layout.tsx` — renders `GlobalNavbar` + `<Outlet />`
- [x] 4.4 Update `app/src/App.tsx` — wrap authenticated routes with `AuthenticatedLayout` instead of bare `ProtectedRoute`
- [x] 4.5 Remove sign-out button from `dashboard-page.tsx` header (moved to navbar user menu)
- [x] 4.6 Remove "Back to dashboard" link from `board-page.tsx` header (navbar provides navigation)

## 5. Board Full-Viewport Layout

- [x] 5.1 Remove `max-w-[90rem]`, `p-6`, border wrapper, and two-column grid from `board-page.tsx`
- [x] 5.2 Replace with full-viewport flex layout: navbar (from layout) → board header → board content (flex-grow)
- [x] 5.3 Apply board background color via `style={{ backgroundColor }}` on outermost board wrapper (default to `#f1f2f4` if null)
- [x] 5.4 Update column background to semi-transparent (`bg-white/90` or `bg-sidebar/90`) to blend with board background
- [x] 5.5 Remove the `<aside>` card detail side panel entirely (replaced by modal in step 8)

## 6. Board Header

- [x] 6.1 Extract `app/src/components/board/board-header.tsx` — board name, presence avatars, board menu
- [x] 6.2 Implement inline-editable board name (click to edit, blur/Enter to save)
- [x] 6.3 Create board menu using shadcn DropdownMenu — items: "Change background", separator, "Delete board" (destructive)
- [x] 6.4 Create `app/src/components/board/board-background-picker.tsx` — Popover with 9 preset color swatches + "No color" option
- [x] 6.5 Wire "Change background" menu item to open the background picker popover
- [x] 6.6 Implement background color update mutation (updates `boards.background_color` in DB)
- [x] 6.7 Wire "Delete board" menu item to open `ConfirmDialog`, then delete + navigate to dashboard
- [x] 6.8 Move presence avatars into the board header component

## 7. Column Header & Menu

- [x] 7.1 Extract `app/src/components/board/column-menu.tsx` — DropdownMenu with Rename, Move left, Move right, separator, Delete
- [x] 7.2 Replace the exposed ← → Delete buttons in column header with a single "..." icon button opening the column menu
- [x] 7.3 Add card count display next to column title (e.g., subtle gray text or Badge)
- [x] 7.4 Wire "Rename" menu item to trigger inline column title editing
- [x] 7.5 Wire "Move left" / "Move right" menu items to call existing `moveColumnByDirection` function
- [x] 7.6 Wire "Delete" menu item to open `ConfirmDialog`, then delete column
- [x] 7.7 Remove the standalone `ColumnReorderButtons` component (no longer needed)

## 8. Card Detail Modal

- [x] 8.1 Create `app/src/components/board/card-detail-modal.tsx` — uses shadcn `Dialog`, reads `cardId` from `useParams()`, fetches card data
- [x] 8.2 Add nested route in `App.tsx`: `/boards/:boardId/cards/:cardId` renders `CardDetailModal` inside board `<Outlet />`
- [x] 8.3 Add `<Outlet />` to `board-page.tsx` for rendering the card modal on top of the board
- [x] 8.4 Move card fields into modal: title (inline edit), description (textarea), due date, labels, assignees, comments
- [x] 8.5 Implement modal close: X button, Escape key, backdrop click — all navigate back to `/boards/:boardId`
- [x] 8.6 Update card tile click handler to `navigate(`/boards/${boardId}/cards/${card.id}`)` instead of `setSelectedCardId`
- [x] 8.7 Remove all `selectedCardId` state and related card detail `<aside>` code from `board-page.tsx`
- [x] 8.8 Separate label management (workspace-level CRUD) from label picker (card-level toggle) in the modal
- [x] 8.9 Style modal at `max-w-3xl` (768px) with proper padding and section layout

## 9. Compact Card Tiles

- [x] 9.1 Change card tile labels from rounded-full text pills to colored rectangular bars (40px wide, 8px tall, rounded-sm, no text)
- [x] 9.2 Create badge row below card title: description indicator icon (AlignLeft, shown if card has non-empty description)
- [x] 9.3 Add comment count badge to badge row (MessageSquare icon + count, only if > 0) — requires fetching comment counts per card
- [x] 9.4 Move due date into badge row as a small chip (Calendar icon + date, red if overdue)
- [x] 9.5 Move assignee avatars to bottom-right of card tile using shadcn Avatar component
- [x] 9.6 Reduce card padding from `p-3` to `px-3 py-2`
- [x] 9.7 Add API function `getCommentCountsByCardIds(cardIds)` in `workspace-api.ts` — batch query for comment counts
- [x] 9.8 Add TanStack Query for comment counts on board, invalidate on realtime events

## 10. Inline Card Creation

- [x] 10.1 Replace `<Input>` in column footer card creation with `<Textarea>` (auto-resize)
- [x] 10.2 Implement Enter to submit, Shift+Enter for newline, Escape to cancel
- [x] 10.3 Style the "Add a card" toggle button to match Trello's "+ Add a card" link style
- [x] 10.4 Keep textarea open after submission for rapid card entry (clear and refocus)

## 11. Inline Column Creation

- [x] 11.1 Create `app/src/components/board/add-column-placeholder.tsx` — translucent "Add another list" button rendered after the last column
- [x] 11.2 Implement expand behavior: clicking placeholder shows an inline form with Input + "Add list" button + X cancel
- [x] 11.3 Wire form submission to `createColumnMutation`
- [x] 11.4 Remove the "Add column" button from the board header (replaced by inline placeholder)

## 12. Dashboard Board Grid

- [x] 12.1 Create `app/src/components/dashboard/board-card.tsx` — tile with board name in white text over background color, ~200px wide, ~100px tall, hover brightness effect
- [x] 12.2 Create `app/src/components/dashboard/create-board-dialog.tsx` — Dialog with name input + background color picker grid
- [x] 12.3 Replace flat `<ul>` board list in `dashboard-page.tsx` with responsive grid of `BoardCard` tiles
- [x] 12.4 Add "Create new board" tile at the end of the grid that opens the create board dialog
- [x] 12.5 Remove inline board creation form, rename/delete buttons from dashboard (rename from board header, delete from board menu)
- [x] 12.6 Move workspace settings (member list, invite link, label management) into a collapsible section below the board grid or a separate `/settings` route

## 13. Update E2E Tests

- [x] 13.1 Update `15.4` keyboard navigation test — fix selectors for new column header structure (no arrow buttons, use menu instead)
- [x] 13.2 Update `15.5` realtime sync test — fix "Add card" selector for textarea-based creation
- [x] 13.3 Update `15.6` presence test — fix selectors for presence avatars in new board header component
- [x] 13.4 Add E2E test: card detail modal opens on card click, URL updates, closes on Escape
- [x] 13.5 Add E2E test: board background color selection updates board appearance
- [ ] 13.6 Run full E2E suite and fix any remaining selector breakage

## 14. Verify & Polish

- [x] 14.1 Run `npm run lint && npm run build` — fix any TypeScript or lint errors
- [ ] 14.2 Verify all 9 preset board background colors render correctly with column transparency
- [ ] 14.3 Verify card detail modal reflects realtime updates from other users
- [ ] 14.4 Verify global navbar renders on all authenticated pages (dashboard, board, onboarding, invite, settings)
- [ ] 14.5 Verify column menu actions (rename, move, delete) all work correctly
- [ ] 14.6 Verify inline card creation with Enter/Shift+Enter/Escape behavior
- [ ] 14.7 Verify inline column creation expand/collapse/submit behavior
