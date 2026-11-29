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
    __isAuthError: z.literal(true),
    name: z.string(),
    message: z.string(),
    code: z.string().optional(),
    status: z.number().optional(),
  })
  .transform(({ code, message, ...metadata }) => ({
    code: code ?? null,
    message,
    metadata: {
      type: 'auth' as const,
      ...metadata,
    },
  }));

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

  const authResult = authErrorSchema.safeParse(error);

  if (authResult.success) {
    return authResult.data;
  }

  return null;
}
