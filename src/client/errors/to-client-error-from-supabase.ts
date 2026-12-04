import { ClientError } from '@/client/errors/client-error';
import { ClientErrorCode } from '@/client/errors/code';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';

/**
 * Converts a parsed Supabase error into a client-facing error.
 * Preserves the original Supabase code, message, and metadata when parsing
 * succeeds; otherwise returns a generic unknown client error.
 */
export function toClientErrorFromSupabase(
  error: ParsedSupabaseError | null
): ClientError {
  if (!error) {
    return new ClientError(ClientErrorCode.UNKNOWN, 'Something went wrong.');
  }

  return new ClientError(error.code, error.message, error.metadata);
}
