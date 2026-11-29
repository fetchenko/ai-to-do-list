import { ClientError } from '@/shared/errors/client-error';

import type { ParsedSupabaseError } from '@/infrastructure/supabase/errors/parse-supabase-error';

/**
 * Converts a validated Supabase error into the client-facing error type.
 * The original Supabase code, message, and parsed metadata are preserved.
 */
export function toClientError(error: ParsedSupabaseError): ClientError {
  return new ClientError(error.code, error.message, error.metadata);
}
