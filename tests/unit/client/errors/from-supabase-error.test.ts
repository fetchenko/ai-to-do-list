import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { toClientSupabaseError } from '@/client/errors/from-supabase-error';
import { ErrorCode } from '@/shared/errors/code';

describe('toClientSupabaseError', () => {
  it('maps duplicate database records to invalid requests', () => {
    const original = {
      code: '23505',
      message: 'duplicate key',
      details: 'Key already exists',
      hint: null,
    };

    const error = toClientSupabaseError(original);

    expect(error).toBeInstanceOf(ClientError);
    expect(error.code).toBe(ErrorCode.INVALID_REQUEST);
    expect(error.status).toBe(409);
    expect(error.cause).toBe(original);
  });

  it('maps rejected fetch requests to network errors', () => {
    const original = new TypeError('Failed to fetch');
    const error = toClientSupabaseError(original);

    expect(error.code).toBe(ErrorCode.NETWORK_ERROR);
    expect(error.status).toBe(503);
    expect(error.cause).toBe(original);
  });

  it('uses a safe fallback for unsupported errors', () => {
    const original = new Error('unexpected');
    const error = toClientSupabaseError(original);

    expect(error.code).toBe(ErrorCode.UNKNOWN);
    expect(error.status).toBe(500);
    expect(error.cause).toBe(original);
  });
});
