import { ClientError } from '@/client/errors/client-error';
import { ClientErrorCode } from '@/client/errors/code';
import { apiErrorSchema } from '@/shared/errors/api-error.schema';

export function parseApiError(error: unknown): ClientError {
  const result = apiErrorSchema.safeParse(error);

  if (!result.success) {
    return new ClientError(ClientErrorCode.UNKNOWN, 'Something went wrong.');
  }

  const { code, message, details } = result.data;

  return new ClientError(code, message, details);
}
