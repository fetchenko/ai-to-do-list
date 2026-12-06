import { describe, expect, it } from 'vitest';

import {
  parseSupabaseError,
  ParsedSupabaseError,
} from '@/infrastructure/supabase/errors/parse-supabase-error';

describe('parseSupabaseError', () => {
  it('converts database errors into Error instances and preserves metadata', () => {
    const parsedError = parseSupabaseError({
      code: '23505',
      message: 'Duplicate key',
      details: 'Key (email) already exists',
      hint: null,
      constraint: 'users_email_key',
    });

    expect(parsedError).toBeInstanceOf(Error);
    expect(parsedError).toBeInstanceOf(ParsedSupabaseError);
    expect(parsedError.name).toBe('SupabaseError');
    expect(parsedError.code).toBe('23505');
    expect(parsedError.message).toBe('Duplicate key');
    expect(parsedError.metadata).toEqual({
      type: 'database',
      name: 'PostgrestError',
      details: 'Key (email) already exists',
      hint: null,
      constraint: 'users_email_key',
    });
  });

  it('converts auth errors into Error instances and preserves metadata', () => {
    const parsedError = parseSupabaseError({
      __isAuthError: true,
      name: 'AuthApiError',
      message: 'Invalid login credentials',
      status: 400,
      code: 'invalid_credentials',
      reason: 'credentials',
    });

    expect(parsedError).toBeInstanceOf(Error);
    expect(parsedError.code).toBe('invalid_credentials');
    expect(parsedError.message).toBe('Invalid login credentials');
    expect(parsedError.metadata).toEqual({
      type: 'auth',
      name: 'AuthApiError',
      status: 400,
      reason: 'credentials',
    });
  });

  it('uses a generic Error for values that do not match a supported Supabase error', () => {
    const parsedError = parseSupabaseError(new Error('Network failure'));

    expect(parsedError).toBeInstanceOf(Error);
    expect(parsedError.code).toBe('UNKNOWN');
    expect(parsedError.message).toBe('Something went wrong.');
    expect(parsedError.metadata).toEqual({ type: 'unknown' });
  });
});
