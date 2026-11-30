import { supabaseAdmin } from '@/infrastructure/supabase/admin';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

export async function checkAiQuotaLimit(userId: string, quotaLimit: number) {
  const { count } = await supabaseAdmin
    .from('ai_generations')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq('user_id', userId)
    .eq('feature', 'generate-subtasks')
    .eq('status', 'success');

  if ((count ?? 0) >= quotaLimit) {
    throw new AppError(ErrorCode.AI_REQUEST_LIMIT, 'AI request limit reached. Please try again later.', `Reached maximum AI requests per user (${quotaLimit})`
    );
  }
}
