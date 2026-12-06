import { ErrorCode } from '@/server/errors/code';
import { apiErrorSchema } from '@/shared/errors/api-error.schema';

export type ParsedApiError = {
  code: ErrorCode;
  message: string;
  metadata: unknown;
};

export function parseApiError(error: unknown): ParsedApiError | null {
  const result = apiErrorSchema.safeParse(error);

  if (!result.success) {
    return null;
  }

  const { details, code, message } = result.data;

  return {
    code,
    message,
    metadata: details,
  };
}
