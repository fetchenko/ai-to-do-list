import { describe, expect, it } from 'vitest';

import { ClientErrorCode } from '@/client/errors/code';
import { toClientError } from '@/client/errors/to-client-error';
import type { ParsedApiError } from '@/client/errors/parse-api-error';
import type { ParsedSupabaseError } from '@/infrastructure/supabase';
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

    const result = toClientError(parsedError);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe('23505');
    expect(result.message).toBe('Duplicate key');
    expect(result.metadata).toBe(parsedError.metadata);
  });

  it('returns a client-specific unknown error when parsing fails', () => {
    const result = toClientError(null);

    expect(result.name).toBe('ClientError');
    expect(result.code).toBe(ClientErrorCode.UNKNOWN);
    expect(result.message).toBe('Something went wrong.');
    expect(result.metadata).toBeUndefined();
  });

  it('uses the unknown code when an external service does not provide a code', () => {
    const parsedError: ParsedSupabaseError = {
      code: null,
      message: 'Authentication request failed',
      metadata: {
        type: 'auth',
        name: 'AuthUnknownError',
      },
    };

    const result = toClientError(parsedError);

    expect(result.code).toBe(ClientErrorCode.UNKNOWN);
    expect(result.message).toBe('Authentication request failed');
    expect(result.metadata).toBe(parsedError.metadata);
  });
});
