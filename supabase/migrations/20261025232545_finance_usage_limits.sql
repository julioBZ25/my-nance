create table private.finance_usage (
  period date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  writes integer not null default 0,
  day date not null default (timezone('utc', now())::date),
  daily_writes integer not null default 0,
  primary key (period, user_id)
);
alter table private.finance_usage enable row level security;
revoke all on private.finance_usage from public, anon, authenticated;

alter table public.finance_workspaces add constraint workspace_size_limit
check (octet_length(state::text) <= 262144);

create or replace function private.save_finance_workspace(expected_revision bigint, new_state jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  current_period date := date_trunc('month', timezone('utc', now()))::date;
  current_day date := timezone('utc', now())::date;
  monthly integer;
  daily integer;
  total integer;
  next_revision bigint;
begin
  if owner_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if octet_length(new_state::text) > 262144 then
    raise exception 'Workspace size limit reached' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(78291413);
  if expected_revision = 0 and not exists (select 1 from public.finance_workspaces where user_id = owner_id)
    and (select count(*) from public.finance_workspaces) >= 10 then
    raise exception 'Development workspace limit reached' using errcode = 'P0001';
  end if;
  select coalesce(sum(writes), 0) into total from private.finance_usage where period = current_period;
  select writes, case when day = current_day then daily_writes else 0 end
    into monthly, daily from private.finance_usage where period = current_period and user_id = owner_id;
  if total >= 10000 or coalesce(monthly, 0) >= 5000 or coalesce(daily, 0) >= 500 then
    raise exception 'Development write limit reached' using errcode = 'P0001';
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
  insert into private.finance_usage(period, user_id, writes, day, daily_writes)
  values (current_period, owner_id, 1, current_day, 1)
  on conflict (period, user_id) do update
  set writes = private.finance_usage.writes + 1, day = current_day,
    daily_writes = case when private.finance_usage.day = current_day then private.finance_usage.daily_writes + 1 else 1 end;
  return next_revision;
end;
$$;

create function private.get_finance_usage()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  current_period date := date_trunc('month', timezone('utc', now()))::date;
  used integer;
  used_today integer;
begin
  if owner_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  select writes, case when day = timezone('utc', now())::date then daily_writes else 0 end
    into used, used_today from private.finance_usage where period = current_period and user_id = owner_id;
  return jsonb_build_object(
    'user_writes', coalesce(used, 0), 'user_limit', 5000,
    'daily_writes', coalesce(used_today, 0), 'daily_limit', 500,
    'total_writes', (select coalesce(sum(writes), 0) from private.finance_usage where period = current_period), 'total_limit', 10000,
    'state_bytes', (select coalesce(max(octet_length(state::text)), 0) from public.finance_workspaces where user_id = owner_id), 'state_limit', 262144,
    'database_bytes', pg_database_size(current_database()), 'database_reference', 500000000
  );
end;
$$;
revoke all on function private.get_finance_usage() from public, anon;
grant execute on function private.get_finance_usage() to authenticated;

create function public.get_finance_usage()
returns jsonb language sql security invoker set search_path = ''
as $$ select private.get_finance_usage(); $$;
revoke all on function public.get_finance_usage() from public, anon;
grant execute on function public.get_finance_usage() to authenticated;
