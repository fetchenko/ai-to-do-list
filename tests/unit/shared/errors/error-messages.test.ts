import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { getErrorMessage } from '@/client/errors/get-error-messages';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

describe('getErrorMessage', () => {
  it('returns the original message for a ClientError with a database code', () => {
    const error = new ClientError('23505', 'Rate limited by Supabase');

    expect(getErrorMessage(error)).toBe('Rate limited by Supabase');
  });

  it('returns the original message for a ClientError with an unknown code', () => {
    const error = new ClientError(
      '23505',
      'Duplicate key value violates unique constraint'
    );

    expect(getErrorMessage(error)).toBe(
      'Duplicate key value violates unique constraint'
    );
  });

  it('returns the original message for an AppError with a known code', () => {
    const error = new AppError(
      ErrorCode.AI_RATE_LIMIT,
      'Internal rate-limit message'
    );

    expect(getErrorMessage(error)).toBe('Internal rate-limit message');
  });

  it('returns the original message for an AppError with an unknown code', () => {
    const error = new AppError(
      'UNRECOGNIZED_CODE' as ErrorCode,
      'Internal error'
    );

    expect(getErrorMessage(error)).toBe('Internal error');
  });

  it('returns the original message for a TypeError', () => {
    expect(getErrorMessage(new TypeError('fetch failed'))).toBe('fetch failed');
  });

  it.each([
    [new Error('Unexpected error'), 'Unexpected error'],
    [null, 'Something went wrong.'],
    [undefined, 'Something went wrong.'],
  ])('returns the expected message for an unknown error', (error, message) => {
    expect(getErrorMessage(error)).toBe(message);
  });
});
