begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(8);
insert into auth.users (id) values
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222');
set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
select is(public.save_finance_workspace(0, '{"months":{},"tx":[]}'), 1::bigint, 'Owner creates workspace');
select is((select count(*) from public.finance_workspaces), 1::bigint, 'Owner reads workspace');
select is(public.save_finance_workspace(1, '{"months":{},"tx":[]}'), 2::bigint, 'Revision increases');
select throws_ok($$select public.save_finance_workspace(1, '{"months":{},"tx":[]}')$$, '40001', 'Workspace changed; reload before saving', 'Stale writes fail');
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
select is((select count(*) from public.finance_workspaces), 0::bigint, 'Other user cannot read owner data');
select is(public.save_finance_workspace(0, '{"months":{},"tx":[]}'), 1::bigint, 'Other user gets separate workspace');
select throws_ok($$update public.finance_workspaces set revision = 20$$, '42501', 'permission denied for table finance_workspaces', 'Direct writes fail');
set local role anon;
select throws_ok($$select * from public.finance_workspaces$$, '42501', 'permission denied for table finance_workspaces', 'Anonymous reads fail');
select * from finish();
rollback;
