drop policy if exists workspace_members_select_members on public.workspace_members;
create policy workspace_members_select_members
on public.workspace_members
for select
to authenticated
using (public.is_workspace_member(workspace_id));

drop policy if exists workspace_members_insert_owner_or_self_invite on public.workspace_members;
create policy workspace_members_insert_owner_or_self_invite
on public.workspace_members
for insert
to authenticated
with check (
  user_id = auth.uid()
  or exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'owner'
  )
);

drop policy if exists workspace_members_delete_owner on public.workspace_members;
create policy workspace_members_delete_owner
on public.workspace_members
for delete
to authenticated
using (
  exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'owner'
  )
);
