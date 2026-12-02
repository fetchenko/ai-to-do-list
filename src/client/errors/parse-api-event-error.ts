import { apiEventErrorSchema } from '@/shared/errors/api-error.schema';

export function parseApiEventError(error: unknown): Error {
  const result = apiEventErrorSchema.safeParse(error);

  if (!result.success) {
    return new Error('Something went wrong.');
  }

  return new Error(result.data.message);
}
