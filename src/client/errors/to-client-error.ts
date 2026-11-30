import { ClientError } from '@/client/errors/client-error';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';
import { ErrorCode } from '@/server/errors/code';

/**
 * Converts a parsed Supabase error into a client-facing error.
 * Preserves the original Supabase code, message, and metadata when parsing
 * succeeds; otherwise returns a generic unknown client error.
 */
export function toClientError(error: ParsedSupabaseError | null): ClientError {
  if (!error) {
    return new ClientError(ErrorCode.UNKNOWN, 'Something went wrong.');
  }

  return new ClientError(error.code, error.message, error.metadata);
}
