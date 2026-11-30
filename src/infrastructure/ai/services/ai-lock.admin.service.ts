import { supabaseAdmin } from '@/infrastructure/supabase/admin';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

export async function tryAcquireLock(userId: string) {
  const { data: lockAcquired, error } = await supabaseAdmin.rpc(
    'try_acquire_user_ai_lock',
    {
      p_user_id: userId,
    }
  );

  if (error) {
    console.error('Failed to check AI generation status', error);
    throw new AppError(ErrorCode.AI_LOCK_REQUEST_FAILED, 'Failed to check AI generation status. Please try again.');
  }

  return lockAcquired;
}

export async function releaseRequestLock(userId: string) {
  await supabaseAdmin.rpc('release_user_ai_lock', { p_user_id: userId });
}
