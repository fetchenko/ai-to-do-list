import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { apiErrorSchema } from '@/shared/errors/api-error.schema';

export function parseApiError(error: unknown, status: number): AppError {
  const result = apiErrorSchema.safeParse(error);

  if (!result.success) {
    return new AppError(ErrorCode.UNKNOWN, status, 'Something went wrong.');
  }

  const { code, message, details } = result.data;

  return new AppError(code, status, message, details);
}
