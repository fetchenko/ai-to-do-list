import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { ClientErrorCode } from '@/client/errors/code';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { getFriendlyErrorMessage } from '@/shared/errors/error-messages';

describe('getFriendlyErrorMessage', () => {
  it('returns the original message for a ClientError with a known code', () => {
    const error = new ClientError(
      '23505',
      'Rate limited by Supabase'
    );

    expect(getFriendlyErrorMessage(error)).toBe('Rate limited by Supabase');
  });

  it('returns the original message for a ClientError with an unknown code', () => {
    const error = new ClientError(
      '23505',
      'Duplicate key value violates unique constraint'
    );

    expect(getFriendlyErrorMessage(error)).toBe(
      'Duplicate key value violates unique constraint'
    );
  });

  it('returns the original message for a ClientError without a code', () => {
    const error = new ClientError(null, 'Authentication request failed');

    expect(getFriendlyErrorMessage(error)).toBe(
      'Authentication request failed'
    );
  });

  it('returns a friendly message for an AppError with a known code', () => {
    const error = new AppError(
      ErrorCode.AI_RATE_LIMIT,
      429,
      'Internal rate-limit message'
    );

    expect(getFriendlyErrorMessage(error)).toBe(
      'Lots of generations happening right now — try again in a moment.'
    );
  });

  it('returns the generic message for an AppError with an unknown code', () => {
    const error = new AppError(
      'UNRECOGNIZED_CODE' as ErrorCode,
      500,
      'Internal error'
    );

    expect(getFriendlyErrorMessage(error)).toBe(
      'Something went wrong. Please try again.'
    );
  });

  it('returns the network message for a TypeError', () => {
    expect(getFriendlyErrorMessage(new TypeError('fetch failed'))).toBe(
      'Network error — check your connection and try again.'
    );
  });

  it.each([new Error('Unexpected error'), null, undefined])(
    'returns the generic message for an unknown error',
    (error) => {
      expect(getFriendlyErrorMessage(error)).toBe(
        'Something went wrong. Please try again.'
      );
    }
  );
});
