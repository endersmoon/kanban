create or replace function public.get_workspace_members_with_email(workspace_id_input uuid)
returns table(user_id uuid, role text, email text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.workspace_members
    where workspace_members.workspace_id = workspace_id_input
    and workspace_members.user_id = auth.uid()
  ) then
    raise exception 'Access denied';
  end if;

  return query
  select wm.user_id, wm.role, au.email
  from public.workspace_members wm
  join auth.users au on au.id = wm.user_id
  where wm.workspace_id = workspace_id_input
  order by wm.joined_at asc;
end;
$$;
