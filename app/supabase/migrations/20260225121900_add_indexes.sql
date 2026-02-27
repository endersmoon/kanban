create index if not exists idx_workspace_members_workspace_user
  on public.workspace_members (workspace_id, user_id);

create index if not exists idx_boards_workspace
  on public.boards (workspace_id);

create index if not exists idx_columns_board
  on public.columns (board_id);

create index if not exists idx_cards_column
  on public.cards (column_id);

create index if not exists idx_cards_board
  on public.cards (board_id);
