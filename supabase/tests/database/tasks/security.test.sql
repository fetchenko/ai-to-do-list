begin;

select plan(4);

-- Create fixtures as the database owner before exercising authenticated RLS.
insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'db-test-user-a@example.test', '', now(), now(), now()),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'db-test-user-b@example.test', '', now(), now(), now());

insert into public.tasks (id, title, user_id)
values
  ('20000000-0000-4000-8000-000000000001', 'User B task', '10000000-0000-4000-8000-000000000002'),
  ('20000000-0000-4000-8000-000000000002', 'User A task', '10000000-0000-4000-8000-000000000001');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

select is(
  (select count(*) from public.tasks where id = '20000000-0000-4000-8000-000000000001'),
  0::bigint,
  'DB-002: authenticated user cannot read another user task'
);

-- The BEFORE INSERT trigger overwrites the supplied owner with auth.uid().
insert into public.tasks (id, title, user_id)
values ('20000000-0000-4000-8000-000000000003', 'Forged owner task', '10000000-0000-4000-8000-000000000002');

select is(
  (select user_id from public.tasks where id = '20000000-0000-4000-8000-000000000003'),
  '10000000-0000-4000-8000-000000000001'::uuid,
  'DB-005: insert trigger overrides supplied user_id with authenticated user'
);

-- WITH CHECK rejects an UPDATE that would move the row to another owner.
select throws_ok(
  $$update public.tasks
    set user_id = '10000000-0000-4000-8000-000000000002'
    where id = '20000000-0000-4000-8000-000000000002'$$,
  '42501',
  null,
  'DB-008: changing task ownership is rejected'
);

select is(
  (select user_id from public.tasks where id = '20000000-0000-4000-8000-000000000002'),
  '10000000-0000-4000-8000-000000000001'::uuid,
  'DB-008: task ownership remains unchanged after rejected update'
);

select * from finish();
rollback;
