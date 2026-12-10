begin;

select
  plan (4);

select
  has_pk ('public', 'tasks', 'tasks has a primary key');

select
  has_fk ('public', 'tasks', 'tasks has foreign keys');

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
