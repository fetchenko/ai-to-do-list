import { describe, expect, it } from 'vitest';

import { parseApiEventError } from '@/client/errors/parse-api-event-error';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

describe('parseApiEventError', () => {
  it('parses a valid event error and preserves details', () => {
    expect(
      parseApiEventError({
        success: false,
        code: ErrorCode.AI_UNAVAILABLE,
        status: 503,
        message: 'AI unavailable',
        details: { provider: 'deepseek' },
      })
    ).toEqual(
      new AppError(ErrorCode.AI_UNAVAILABLE, 'AI unavailable', {
        provider: 'deepseek',
      })
    );
  });

  it('does not use the event status as part of AppError', () => {
    expect(
      parseApiEventError({
        success: false,
        code: ErrorCode.AI_UNAVAILABLE,
        status: 500,
        message: 'AI unavailable',
      })
    ).toEqual(new AppError(ErrorCode.AI_UNAVAILABLE, 'AI unavailable'));
  });

  it('returns UNKNOWN for invalid event errors', () => {
    expect(
      parseApiEventError({
        success: false,
        code: 'INVALID_CODE',
        status: 503,
        message: 'AI unavailable',
      })
    ).toEqual(new AppError(ErrorCode.UNKNOWN, 'Something went wrong.'));
  });

  it.each([
    null,
    undefined,
    {},
    { success: false, code: ErrorCode.AI_UNAVAILABLE },
    {
      success: false,
      code: ErrorCode.AI_UNAVAILABLE,
      status: '503',
      message: 'x',
    },
  ])('returns UNKNOWN for invalid input: %s', (input) => {
    expect(parseApiEventError(input)).toEqual(
      new AppError(ErrorCode.UNKNOWN, 'Something went wrong.')
    );
  });
});
