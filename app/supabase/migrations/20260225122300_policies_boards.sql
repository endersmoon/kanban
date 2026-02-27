drop policy if exists boards_select_members on public.boards;
create policy boards_select_members
on public.boards
for select
to authenticated
using (public.is_workspace_member(workspace_id));

drop policy if exists boards_insert_members on public.boards;
create policy boards_insert_members
on public.boards
for insert
to authenticated
with check (
  public.is_workspace_member(workspace_id)
  and created_by = auth.uid()
);

drop policy if exists boards_update_members on public.boards;
create policy boards_update_members
on public.boards
for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

drop policy if exists boards_delete_members on public.boards;
create policy boards_delete_members
on public.boards
for delete
to authenticated
using (public.is_workspace_member(workspace_id));
