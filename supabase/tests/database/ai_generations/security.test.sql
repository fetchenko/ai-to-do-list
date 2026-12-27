begin;

select plan(9);

-- Fixtures are created as the database owner before exercising database roles.
insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
  ('30000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'ai-test-user-a@example.test', '', now(), now(), now()),
  ('30000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'ai-test-user-b@example.test', '', now(), now(), now());

insert into public.tasks (id, title, user_id)
values
  ('40000000-0000-4000-8000-000000000001', 'AI task A', '30000000-0000-4000-8000-000000000001'),
  ('40000000-0000-4000-8000-000000000002', 'AI task B', '30000000-0000-4000-8000-000000000002');

-- A generation owned by user B is used to verify row-level read isolation.
insert into public.ai_generations (id, task_id, user_id, feature, status)
values (
  '50000000-0000-4000-8000-000000000002',
  '40000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000002',
  'test',
  'completed'
);

-- The service role is the backend's privileged database role.
set local role service_role;

insert into public.ai_generations (id, task_id, user_id, feature, status)
values (
  '50000000-0000-4000-8000-000000000001',
  '40000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000001',
  'test',
  'started'
);

select is(
  (select count(*) from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  1::bigint,
  'DB-010: service role can insert AI generations'
);

update public.ai_generations
set status = 'completed'
where id = '50000000-0000-4000-8000-000000000001';

select is(
  (select status from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  'completed',
  'DB-010: service role can update AI generations'
);

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

select is(
  (select count(*) from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  1::bigint,
  'DB-009: user can read their own AI generations'
);

select is(
  (select count(*) from public.ai_generations where id = '50000000-0000-4000-8000-000000000002'),
  0::bigint,
  'DB-009: user cannot read another user AI generations'
);

select throws_ok(
  $$insert into public.ai_generations (task_id, user_id, feature, status)
    values ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'test', 'started')$$,
  '42501',
  'DB-010: user cannot insert AI generations'
);

select throws_ok(
  $$update public.ai_generations
    set status = 'tampered'
    where id = '50000000-0000-4000-8000-000000000001'$$,
  '42501',
  'DB-010: user cannot update AI generations'
);

select throws_ok(
  $$delete from public.ai_generations
    where id = '50000000-0000-4000-8000-000000000001'$$,
  '42501',
  'DB-010: user cannot delete AI generations'
);

reset role;
set local role service_role;

select is(
  (select count(*) from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  1::bigint,
  'DB-010: user write attempts do not remove the service-managed generation'
);

delete from public.ai_generations
where id = '50000000-0000-4000-8000-000000000001';

select is(
  (select count(*) from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  0::bigint,
  'DB-010: service role can delete AI generations'
);

select * from finish();
rollback;
