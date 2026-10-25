create table public.finance_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  constraint valid_workspace check (
    jsonb_typeof(state) = 'object'
    and state ? 'months' and jsonb_typeof(state->'months') = 'object'
    and state ? 'tx' and jsonb_typeof(state->'tx') = 'array'
  )
);

alter table public.finance_workspaces enable row level security;
revoke all on public.finance_workspaces from anon, authenticated;
grant select on public.finance_workspaces to authenticated;

create policy read_own_workspace on public.finance_workspaces
for select to authenticated using ((select auth.uid()) = user_id);

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create function private.save_finance_workspace(expected_revision bigint, new_state jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  next_revision bigint;
begin
  if owner_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if expected_revision = 0 then
    insert into public.finance_workspaces(user_id, state)
    values (owner_id, new_state)
    on conflict (user_id) do nothing
    returning revision into next_revision;
  else
    update public.finance_workspaces
    set state = new_state, revision = revision + 1, updated_at = now()
    where user_id = owner_id and revision = expected_revision
    returning revision into next_revision;
  end if;
  if next_revision is null then
    raise exception 'Workspace changed; reload before saving' using errcode = '40001';
  end if;
  return next_revision;
end;
$$;

revoke all on function private.save_finance_workspace(bigint, jsonb) from public, anon;
grant execute on function private.save_finance_workspace(bigint, jsonb) to authenticated;

create function public.save_finance_workspace(expected_revision bigint, new_state jsonb)
returns bigint
language sql
security invoker
set search_path = ''
as $$
  select private.save_finance_workspace(expected_revision, new_state);
$$;

revoke all on function public.save_finance_workspace(bigint, jsonb) from public, anon;
grant execute on function public.save_finance_workspace(bigint, jsonb) to authenticated;
