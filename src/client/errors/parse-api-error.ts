import { apiErrorSchema } from '@/shared/errors/api-error.schema';

export function parseApiError(error: unknown): Error {
  const result = apiErrorSchema.safeParse(error);

  if (!result.success) {
    return new Error('Something went wrong.');
  }

  return new Error(result.data.message);
}
