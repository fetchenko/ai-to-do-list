import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';
import { apiEventErrorSchema } from '@/shared/errors/api-error.schema';

export function parseApiEventError(error: unknown): AppError {
  const result = apiEventErrorSchema.safeParse(error);

  if (!result.success) {
    return new AppError(
      ErrorCode.UNKNOWN,
      ErrorHttpStatus[ErrorCode.UNKNOWN],
      'Something went wrong.'
    );
  }

  const { code, message, status, details } = result.data;

  return new AppError(code, status, message, details);
}
