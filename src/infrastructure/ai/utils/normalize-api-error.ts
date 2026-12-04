import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { getHttpStatusCode } from '@/server/errors/utils/get-http-status-code';
import { isAbortError } from '@/server/errors/utils/is-abort-error';
import { ApiEventError } from '@/shared/errors/api-error.schema';

const DEFAULT_AI_ERROR_MESSAGE = 'AI generation failed';

export function normalizeApiError(err: unknown): ApiEventError {
  let code: ErrorCode;
  let message: string;

  if (isAbortError(err)) {
    code = ErrorCode.AI_GENERATION_TIMEOUT;
    message = 'AI request timed out';
  } else if (err instanceof AppError) {
    code = err.code ?? ErrorCode.AI_GENERATION_FAILED;
    message = err.message ?? DEFAULT_AI_ERROR_MESSAGE;
  } else {
    code = ErrorCode.AI_GENERATION_FAILED;
    message = DEFAULT_AI_ERROR_MESSAGE;
  }

  return {
    code,
    message,
    status: getHttpStatusCode(code),
  };
}
