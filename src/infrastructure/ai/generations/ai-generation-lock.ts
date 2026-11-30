import {
  releaseRequestLock,
  tryAcquireLock,
} from '@/infrastructure/ai/services/ai-lock.admin.service';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

export type AiRequestLock = {
  release(): Promise<void>;
};

export async function acquireAiRequestLock(
  userId: string
): Promise<AiRequestLock> {
  const acquired = await tryAcquireLock(userId);

  if (!acquired) {
    throw new AppError(ErrorCode.AI_LOCK_ACTIVE, 'AI already running', 'Another AI generation is already running for this user');
  }

  let releasePromise: Promise<void> | undefined;

  return {
    release() {
      if (!releasePromise) {
        releasePromise = releaseRequestLock(userId);
      }

      return releasePromise;
    },
  };
}
