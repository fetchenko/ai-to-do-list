begin;

select
  plan (4);

select
  has_pk ('public', 'tasks', 'tasks has a primary key');

select
  fk_ok (
    'public',
    'tasks',
    'user_id',
    'auth',
    'users',
    'id',
    'tasks.user_id references auth.users.id'
  );

select
  col_not_null ('public', 'tasks', 'id', 'id is required');

select
  col_not_null (
    'public',
    'tasks',
    'user_id',
    'user_id is required'
  );

select
  *
from
  finish ();

rollback;
