import { ClientError } from '@/client/errors/client-error';
import { ErrorCode } from '@/server/errors/code';

const RETRYABLE_ERRORS = new Set<string>([
  ErrorCode.AI_GENERATION_TIMEOUT,
  ErrorCode.AI_UNAVAILABLE,
  ErrorCode.AI_GENERATION_FAILED,
]);

export function isRetryableError(error: unknown): boolean {
  return error instanceof ClientError && RETRYABLE_ERRORS.has(error.code ?? '');
}
