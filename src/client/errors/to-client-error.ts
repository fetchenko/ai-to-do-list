import { ClientError } from '@/client/errors/client-error';
import type { ParsedApiError } from '@/client/errors/parse-api-error';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';

type ParsedClientError = ParsedApiError | ParsedSupabaseError | null;

/**
 * Maps an external API or Supabase error to a client-facing error.
 * Returns a generic unknown client error when parsing fails or no code is provided.
 */
export function toClientError(error: ParsedClientError): ClientError {
  if (!error) {
    return new ClientError('UNKNOWN', 'Something went wrong.');
  }

  return new ClientError(
    error.code ?? 'UNKNOWN',
    error.message,
    error.metadata
  );
}
