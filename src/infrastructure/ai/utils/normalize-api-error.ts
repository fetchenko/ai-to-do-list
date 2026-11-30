import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { isAbortError } from '@/server/errors/utils/is-abort-error';
import { ApiError } from '@/shared/errors/api-error.schema';

const DEFAULT_AI_ERROR_MESSAGE = 'Failed to generate subtasks. Please try again.';

export function normalizeApiError(err: unknown): ApiError {
  if (isAbortError(err)) {
    return {
      code: ErrorCode.AI_GENERATION_TIMEOUT,
      message: 'AI generation timed out. Please try again.',
    };
  }

  if (err instanceof AppError) {
    return {
      code: err.code ?? ErrorCode.AI_GENERATION_FAILED,
      message: err.message ?? DEFAULT_AI_ERROR_MESSAGE,
    };
  }

  return {
    code: ErrorCode.AI_GENERATION_FAILED,
    message: DEFAULT_AI_ERROR_MESSAGE,
  };
}
