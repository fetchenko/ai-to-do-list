import { describe, expect, it } from 'vitest';

import { toClientError } from '@/client/errors/to-client-error';
import type { ParsedApiError } from '@/client/errors/parse-api-error';
import { parseSupabaseError } from '@/infrastructure/supabase/errors/parse-supabase-error';
import { ErrorCode } from '@/server/errors/code';

describe('toClientError', () => {
  it('maps a parsed API error to a client error and preserves its metadata', () => {
    const apiError: ParsedApiError = {
      code: ErrorCode.AI_UNAVAILABLE,
      message: 'AI unavailable',
      metadata: { provider: 'deepseek' },
    };

    const result = toClientError(apiError);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe(ErrorCode.AI_UNAVAILABLE);
    expect(result.message).toBe('AI unavailable');
    expect(result.metadata).toBe(apiError.metadata);
  });

  it('maps a parsed API error without metadata', () => {
    const apiError: ParsedApiError = {
      code: ErrorCode.AI_GENERATION_TIMEOUT,
      message: 'AI request timed out',
      metadata: undefined,
    };

    const result = toClientError(apiError);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe(ErrorCode.AI_GENERATION_TIMEOUT);
    expect(result.message).toBe('AI request timed out');
    expect(result.metadata).toBeUndefined();
  });

  it('preserves a parsed Supabase error code, message, and metadata', () => {
    const parsedError = parseSupabaseError({
      code: '23505',
      message: 'Duplicate key',
      details: 'Key (email) already exists',
      hint: null,
    });

    const result = toClientError(parsedError);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe('23505');
    expect(result.message).toBe('Duplicate key');
    expect(result.metadata).toEqual(parsedError.metadata);
  });

  it('returns a client-specific unknown error when parsing fails', () => {
    const result = toClientError(null);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe('UNKNOWN');
    expect(result.message).toBe('Something went wrong.');
    expect(result.metadata).toBeUndefined();
  });

  it('uses the unknown code when an external service does not provide a code', () => {
    const parsedError = parseSupabaseError({
      __isAuthError: true,
      name: 'AuthUnknownError',
      message: 'Authentication request failed',
    });

    const result = toClientError(parsedError);

    expect(result.code).toBe('UNKNOWN');
    expect(result.message).toBe('Authentication request failed');
    expect(result.metadata).toEqual(parsedError.metadata);
  });
});
