drop policy if exists card_members_all_members on public.card_members;
create policy card_members_all_members
on public.card_members
for all
to authenticated
using (
  exists (
    select 1
    from public.cards c
    join public.boards b on b.id = c.board_id
    where c.id = card_id
      and public.is_workspace_member(b.workspace_id)
  )
)
with check (
  exists (
    select 1
    from public.cards c
    join public.boards b on b.id = c.board_id
    where c.id = card_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists card_comments_select_members on public.card_comments;
create policy card_comments_select_members
on public.card_comments
for select
to authenticated
using (
  exists (
    select 1
    from public.cards c
    join public.boards b on b.id = c.board_id
    where c.id = card_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists card_comments_insert_members on public.card_comments;
create policy card_comments_insert_members
on public.card_comments
for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.cards c
    join public.boards b on b.id = c.board_id
    where c.id = card_id
      and public.is_workspace_member(b.workspace_id)
  )
);

drop policy if exists card_comments_update_owner on public.card_comments;
create policy card_comments_update_owner
on public.card_comments
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists card_comments_delete_owner on public.card_comments;
create policy card_comments_delete_owner
on public.card_comments
for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists labels_all_members on public.labels;
create policy labels_all_members
on public.labels
for all
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

drop policy if exists card_labels_all_members on public.card_labels;
create policy card_labels_all_members
on public.card_labels
for all
to authenticated
using (
  exists (
    select 1
    from public.cards c
    join public.boards b on b.id = c.board_id
    where c.id = card_id
      and public.is_workspace_member(b.workspace_id)
  )
)
with check (
  exists (
    select 1
    from public.cards c
    join public.boards b on b.id = c.board_id
    join public.labels l on l.id = label_id
    where c.id = card_id
      and b.workspace_id = l.workspace_id
      and public.is_workspace_member(b.workspace_id)
  )
);
