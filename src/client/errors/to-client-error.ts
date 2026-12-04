import { ClientError } from '@/client/errors/client-error';
import { ClientErrorCode } from '@/client/errors/code';
import type { ApiError } from '@/shared/errors/api-error.schema';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';

type ParsedClientError = ApiError | ParsedSupabaseError | null;

/**
 * Maps a parsed API or Supabase error to a client-facing error.
 * Returns a generic unknown client error when parsing fails.
 */
export function toClientError(error: ParsedClientError): ClientError {
  if (!error) {
    return new ClientError(ClientErrorCode.UNKNOWN, 'Something went wrong.');
  }

  return new ClientError(
    error.code,
    error.message,
    'details' in error
      ? error.details
      : 'metadata' in error
        ? error.metadata
        : undefined
  );
}
