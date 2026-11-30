import { normalizeApiError } from '@/infrastructure/ai/utils/normalize-api-error';
import { getHttpStatusCode } from '@/server/errors/utils/get-http-status-code';
import { ApiEventError } from '@/shared/errors/api-error.schema';

export function normalizeApiEventError(err: unknown): ApiEventError {
  const normalizedError = normalizeApiError(err);

  return {
    ...normalizedError,
    status: getHttpStatusCode(normalizedError.code),
  };
}
