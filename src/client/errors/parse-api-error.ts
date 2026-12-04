import { apiErrorSchema, type ApiError } from '@/shared/errors/api-error.schema';

export function parseApiError(error: unknown): ApiError | null {
  const result = apiErrorSchema.safeParse(error);

  return result.success ? result.data : null;
}
