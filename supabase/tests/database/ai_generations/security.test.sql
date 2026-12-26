begin;

select plan(5);

-- Reuse the same deterministic users in this isolated transaction.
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

select is(
  (with changed as (
    update public.ai_generations set status = 'tampered'
    where id = '50000000-0000-4000-8000-000000000001'
    returning 1
  ) select count(*) from changed),
  0::bigint,
  'DB-010: authenticated user cannot update AI generations'
);

select is(
  (with deleted as (
    delete from public.ai_generations
    where id = '50000000-0000-4000-8000-000000000001'
    returning 1
  ) select count(*) from deleted),
  0::bigint,
  'DB-010: authenticated user cannot delete AI generations'
);

-- The row remains present when inspected by the privileged test role after RESET ROLE.
reset role;
select is(
  (select status from public.ai_generations where id = '50000000-0000-4000-8000-000000000001'),
  'completed',
  'DB-010: denied update/delete leave the original AI generation unchanged'
);

select * from finish();
rollback;
