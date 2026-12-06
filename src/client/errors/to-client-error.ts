import { ClientError } from '@/client/errors/client-error';
import type { ParsedApiError } from '@/client/errors/parse-api-error';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';

type ParsedClientError = ParsedApiError | ParsedSupabaseError | null;

const UNKNOWN_ERROR_CODE = 'UNKNOWN_ERROR_CODE';

/**
 * Maps an external API or Supabase error to a client-facing error.
 * Returns a generic unknown client error when parsing fails or no code is provided.
 */
export function toClientError(error: ParsedClientError): ClientError {
  if (!error) {
    return new ClientError(UNKNOWN_ERROR_CODE, 'Something went wrong.');
  }

  return new ClientError(
    error.code ?? UNKNOWN_ERROR_CODE,
    error.message,
    error.metadata
  );
}
