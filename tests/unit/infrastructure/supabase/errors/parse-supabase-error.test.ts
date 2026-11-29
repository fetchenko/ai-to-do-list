import { describe, expect, it } from 'vitest';

import { parseSupabaseError } from '@/infrastructure/supabase';

describe('parseSupabaseError', () => {
  it('parses database errors and preserves additional properties', () => {
    const error = {
      code: '23505',
      message: 'Duplicate key',
      details: 'Key (email) already exists',
      hint: null,
      constraint: 'users_email_key',
    };

    expect(parseSupabaseError(error)).toEqual({
      code: '23505',
      message: 'Duplicate key',
      metadata: {
        type: 'database',
        name: 'PostgrestError',
        details: 'Key (email) already exists',
        hint: null,
        constraint: 'users_email_key',
      },
    });
  });

  it('parses auth errors and preserves additional properties', () => {
    const error = {
      __isAuthError: true,
      name: 'AuthApiError',
      message: 'Invalid login credentials',
      status: 400,
      code: 'invalid_credentials',
      reason: 'credentials',
    };

    expect(parseSupabaseError(error)).toEqual({
      code: 'invalid_credentials',
      message: 'Invalid login credentials',
      metadata: {
        type: 'auth',
        __isAuthError: true,
        name: 'AuthApiError',
        status: 400,
        reason: 'credentials',
      },
    });
  });

  it('supports auth errors without a code or status', () => {
    const error = {
      __isAuthError: true,
      name: 'AuthUnknownError',
      message: 'Authentication request failed',
    };

    expect(parseSupabaseError(error)).toEqual({
      code: null,
      message: 'Authentication request failed',
      metadata: {
        type: 'auth',
        __isAuthError: true,
        name: 'AuthUnknownError',
      },
    });
  });

  it('returns null for values that do not match a supported Supabase error', () => {
    expect(parseSupabaseError(new Error('Network failure'))).toBeNull();
    expect(parseSupabaseError({ code: '23505', message: 'Incomplete' })).toBeNull();
    expect(parseSupabaseError(null)).toBeNull();
  });
});
