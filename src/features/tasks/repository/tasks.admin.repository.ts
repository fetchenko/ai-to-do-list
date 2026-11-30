import 'server-only';

import { supabaseAdmin } from '@/infrastructure/supabase/admin';
import { DbTaskForSubtaskGeneration } from '@/infrastructure/supabase/types/database-task.types';
import { DatabaseError } from '@/server/errors/app-error';

export async function getTaskForUser(
  taskId: string,
  userId: string
): Promise<DbTaskForSubtaskGeneration> {
  const { data, error } = await supabaseAdmin
    .from('tasks')
    .select('id, user_id, title')
    .eq('id', taskId)
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    throw new DatabaseError({ error });
  }
  return data;
}
