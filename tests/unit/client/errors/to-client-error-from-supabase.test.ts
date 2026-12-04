import { describe, expect, it } from 'vitest';

import { ClientErrorCode } from '@/client/errors/code';
import { toClientErrorFromSupabase } from '@/client/errors/to-client-error-from-supabase';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';

describe('toClientErrorFromSupabase', () => {
  it('preserves database error code, message, and metadata', () => {
    const parsedError: ParsedSupabaseError = {
      code: '23505',
      message: 'Duplicate key',
      metadata: {
        type: 'database',
        name: 'PostgrestError',
        details: 'Key (email) already exists',
        hint: null,
      },
    };

    const result = toClientErrorFromSupabase(parsedError);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe('23505');
    expect(result.message).toBe('Duplicate key');
    expect(result.metadata).toBe(parsedError.metadata);
  });

  it('returns a client-specific unknown error when parsing fails', () => {
    const result = toClientErrorFromSupabase(null);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe(ClientErrorCode.UNKNOWN);
    expect(result.message).toBe('Something went wrong.');
    expect(result.metadata).toBeUndefined();
  });

  it('preserves a null auth error code', () => {
    const parsedError: ParsedSupabaseError = {
      code: null,
      message: 'Authentication request failed',
      metadata: {
        type: 'auth',
        name: 'AuthUnknownError',
      },
    };

    const result = toClientErrorFromSupabase(parsedError);

    expect(result.code).toBeNull();
    expect(result.message).toBe('Authentication request failed');
    expect(result.metadata).toBe(parsedError.metadata);
  });
});
