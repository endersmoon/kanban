drop policy if exists columns_select_members on public.columns;
create policy columns_select_members
on public.columns
for select
to authenticated
using (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists columns_insert_members on public.columns;
create policy columns_insert_members
on public.columns
for insert
to authenticated
with check (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists columns_update_members on public.columns;
create policy columns_update_members
on public.columns
for update
to authenticated
using (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
)
with check (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists columns_delete_members on public.columns;
create policy columns_delete_members
on public.columns
for delete
to authenticated
using (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists cards_select_members on public.cards;
create policy cards_select_members
on public.cards
for select
to authenticated
using (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists cards_insert_members on public.cards;
create policy cards_insert_members
on public.cards
for insert
to authenticated
with check (
  created_by = auth.uid()
  and exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists cards_update_members on public.cards;
create policy cards_update_members
on public.cards
for update
to authenticated
using (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
)
with check (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists cards_delete_members on public.cards;
create policy cards_delete_members
on public.cards
for delete
to authenticated
using (
  exists (
    select 1
    from public.boards b
    where b.id = board_id
      and public.is_workspace_member(b.workspace_id)
  )
);
