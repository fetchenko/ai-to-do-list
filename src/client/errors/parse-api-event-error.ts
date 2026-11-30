import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { apiEventErrorSchema } from '@/shared/errors/api-error.schema';

export function parseApiEventError(error: unknown): AppError {
  const result = apiEventErrorSchema.safeParse(error);

  if (!result.success) {
    return new AppError(ErrorCode.UNKNOWN, 'Something went wrong.');
  }

  const { code, message, details } = result.data;

  return new AppError(code, message, details);
}
