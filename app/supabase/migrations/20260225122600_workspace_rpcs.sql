create or replace function public.create_workspace_with_owner(workspace_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_workspace_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if char_length(trim(workspace_name)) < 1 or char_length(trim(workspace_name)) > 100 then
    raise exception 'Invalid workspace name';
  end if;

  insert into public.workspaces (name, created_by)
  values (trim(workspace_name), auth.uid())
  returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, auth.uid(), 'owner')
  on conflict (workspace_id, user_id) do nothing;

  return new_workspace_id;
end;
$$;

create or replace function public.accept_workspace_invite(invite text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  invite_workspace_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select w.id into invite_workspace_id
  from public.workspaces w
  where w.invite_token = invite
  limit 1;

  if invite_workspace_id is null then
    raise exception 'Invalid invite token';
  end if;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (invite_workspace_id, auth.uid(), 'member')
  on conflict (workspace_id, user_id) do nothing;

  return invite_workspace_id;
end;
$$;
