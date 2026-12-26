begin;

select plan(5);

-- Fixtures are created as the database owner before exercising authenticated grants and RLS.
insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
  ('30000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'ai-test-user-a@example.test', '', now(), now(), now()),
  ('30000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'ai-test-user-b@example.test', '', now(), now(), now());

insert into public.tasks (id, title, user_id)
values
  ('40000000-0000-4000-8000-000000000001', 'AI task A', '30000000-0000-4000-8000-000000000001'),
  ('40000000-0000-4000-8000-000000000002', 'AI task B', '30000000-0000-4000-8000-000000000002');

insert into public.ai_generations (id, task_id, user_id, feature, status)
values
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002', 'test', 'completed');

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

select is(
  (select count(*) from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  0::bigint,
  'DB-009: authenticated user cannot read another user AI generation'
);

select throws_ok(
  $$insert into public.ai_generations (task_id, user_id) values ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001')$$,
  '42501',
  null,
  'DB-010: authenticated user cannot insert AI generations'
);

select throws_ok(
  $$update public.ai_generations set status = 'tampered'
    where id = '50000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'DB-010: authenticated user cannot update AI generations'
);

select throws_ok(
  $$delete from public.ai_generations
    where id = '50000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'DB-010: authenticated user cannot delete AI generations'
);

-- Verify through the privileged test role that denied operations left the row unchanged.
reset role;
select is(
  (select status from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  'completed',
  'DB-010: denied writes leave the original AI generation unchanged'
);

select * from finish();
rollback;
