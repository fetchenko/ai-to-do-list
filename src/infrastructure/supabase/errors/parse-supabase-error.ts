import { isAuthError } from '@supabase/supabase-js';
import { z } from 'zod';

const databaseErrorSchema = z.looseObject({
  code: z.string(),
  message: z.string(),
  details: z.string().nullable(),
  hint: z.string().nullable(),
});

const authErrorSchema = z.looseObject({
  name: z.string(),
  message: z.string(),
  code: z.string().optional(),
  status: z.number().optional(),
});

export class ParsedSupabaseError extends Error {
  constructor(
    public readonly code: string | null,
    message: string,
    public readonly metadata: Record<string, unknown>
  ) {
    super(message);
    this.name = 'SupabaseError';
  }
}

/**
 * Converts supported Supabase errors into Error instances so callers can
 * throw the result directly. Unknown values receive a safe fallback error.
 */
export function parseSupabaseError(error: unknown): ParsedSupabaseError {
  const databaseResult = databaseErrorSchema.safeParse(error);

  if (databaseResult.success) {
    const { code, message, ...metadata } = databaseResult.data;

    return new ParsedSupabaseError(code, message, {
      type: 'database',
      name: 'PostgrestError',
      ...metadata,
    });
  }

  if (isAuthError(error)) {
    const authResult = authErrorSchema.safeParse(error);

    if (authResult.success) {
      const { code, message, ...metadata } = authResult.data;

      // The marker is used by Supabase's type guard, not part of app metadata.
      delete metadata.__isAuthError;

      return new ParsedSupabaseError(code ?? null, message, {
        type: 'auth',
        ...metadata,
      });
    }
  }

  return new ParsedSupabaseError('UNKNOWN', 'Something went wrong.', {
    type: 'unknown',
  });
}
