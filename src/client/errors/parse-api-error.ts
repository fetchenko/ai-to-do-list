import { apiErrorSchema, type ApiError } from '@/shared/errors/api-error.schema';

export type ParsedApiError = Omit<ApiError, 'details'> & {
  metadata?: ApiError['details'];
};

export function parseApiError(error: unknown): ParsedApiError | null {
  const result = apiErrorSchema.safeParse(error);

  if (!result.success) {
    return null;
  }

  const { details, ...apiError } = result.data;

  return {
    ...apiError,
    metadata: details,
  };
}
