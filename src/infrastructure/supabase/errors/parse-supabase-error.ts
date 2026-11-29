import { isAuthError } from '@supabase/supabase-js';
import { z } from 'zod';

const databaseErrorSchema = z
  .looseObject({
    code: z.string(),
    message: z.string(),
    details: z.string().nullable(),
    hint: z.string().nullable(),
  })
  .transform(({ code, message, ...metadata }) => ({
    code,
    message,
    metadata: {
      type: 'database' as const,
      name: 'PostgrestError',
      ...metadata,
    },
  }));

const authErrorSchema = z
  .looseObject({
    name: z.string(),
    message: z.string(),
    code: z.string().optional(),
    status: z.number().optional(),
  })
  .transform(({ code, message, ...metadata }) => {
    // The marker is used by Supabase's type guard, not part of our app metadata.
    delete metadata.__isAuthError;

    return {
      code: code ?? null,
      message,
      metadata: {
        type: 'auth' as const,
        ...metadata,
      },
    };
  });

export type ParsedSupabaseError =
  | z.output<typeof databaseErrorSchema>
  | z.output<typeof authErrorSchema>;

/**
 * Validates and normalizes supported Supabase errors.
 *
 * Unknown errors return null so callers can preserve their existing fallback
 * handling instead of incorrectly classifying arbitrary objects as Supabase
 * errors.
 */
export function parseSupabaseError(
  error: unknown
): ParsedSupabaseError | null {
  const databaseResult = databaseErrorSchema.safeParse(error);

  if (databaseResult.success) {
    return databaseResult.data;
  }

  if (!isAuthError(error)) {
    return null;
  }

  const authResult = authErrorSchema.safeParse(error);

  return authResult.success ? authResult.data : null;
}
