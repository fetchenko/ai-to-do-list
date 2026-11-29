import { ClientError } from '@/shared/errors/client-error';
import { ErrorCode } from '@/shared/errors/code';

import type { ParsedSupabaseError } from '@/infrastructure/supabase/errors/parse-supabase-error';

/**
 * Converts a parsed Supabase error into a client-facing error.
 * Preserves the original Supabase code, message, and metadata when parsing
 * succeeds; otherwise returns a generic unknown client error.
 */
export function toClientError(
  error: ParsedSupabaseError | null
): ClientError {
  if (!error) {
    return new ClientError(ErrorCode.UNKNOWN, 'Something went wrong.');
  }

  return new ClientError(error.code, error.message, error.metadata);
}
