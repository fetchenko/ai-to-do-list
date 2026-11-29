import { ClientError } from '@/client/errors/client-error';
import { ErrorCode } from '@/shared/errors/code';
import { parseSupabaseError } from '@/infrastructure/supabase';

function normalizeSupabaseError(error: unknown): ClientError {
  const parsed = parseSupabaseError(error);

  if (!parsed) {
    return new ClientError(
      ErrorCode.UNKNOWN,
      'Something went wrong. Please try again.',
      500,
      { cause: error }
    );
  }

  if (parsed.metadata.type === 'database') {
    switch (parsed.code) {
      case '23505':
        return new ClientError(ErrorCode.INVALID_REQUEST, 'This already exists.', 409, { cause: error });
      case '42501':
        return new ClientError(ErrorCode.FORBIDDEN, "You don't have permission to do that.", 403, { cause: error });
      default:
        return new ClientError(ErrorCode.DATABASE_ERROR, 'We had trouble saving your changes. Please try again.', 500, { cause: error });
    }
  }

  const status = parsed.metadata.status;
  const code = parsed.code;

  if (status === 429) {
    return new ClientError(ErrorCode.UNKNOWN, 'Too many requests. Please try again later.', 429, { cause: error });
  }
  if (status !== undefined && status >= 500) {
    return new ClientError(ErrorCode.INTERNAL_SERVER_ERROR, 'The service is temporarily unavailable. Please try again.', status, { cause: error });
  }
  if (code === 'invalid_credentials' || code === 'email_not_confirmed' || status === 401) {
    return new ClientError(ErrorCode.UNAUTHORIZED, 'Invalid authentication details.', 401, { cause: error });
  }
  if (status === 403) {
    return new ClientError(ErrorCode.FORBIDDEN, "You don't have permission to do that.", 403, { cause: error });
  }

  return new ClientError(ErrorCode.UNKNOWN, 'Authentication failed. Please try again.', status ?? 500, { cause: error });
}

export function toClientSupabaseError(error: unknown): ClientError {
  if (error instanceof ClientError) return error;

  if (error instanceof TypeError) {
    return new ClientError(
      ErrorCode.NETWORK_ERROR,
      'Unable to connect. Check your connection and try again.',
      503,
      { cause: error }
    );
  }

  return normalizeSupabaseError(error);
}

export async function runClientSupabaseQuery<T>(
  query: PromiseLike<{ data: T; error: unknown }>
): Promise<T> {
  try {
    const { data, error } = await query;
    if (error) throw error;
    return data;
  } catch (error) {
    throw toClientSupabaseError(error);
  }
}
