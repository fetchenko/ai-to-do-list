import { describe, expect, it } from 'vitest';

import { parseApiEventError } from '@/client/errors/parse-api-event-error';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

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
      new AppError(ErrorCode.AI_UNAVAILABLE, 503, 'AI unavailable', {
        provider: 'deepseek',
      })
    );
  });

  it('returns UNKNOWN for invalid event errors', () => {
    expect(
      parseApiEventError({
        success: false,
        code: 'INVALID_CODE',
        status: 503,
        message: 'AI unavailable',
      })
    ).toEqual(
      new AppError(
        ErrorCode.UNKNOWN,
        ErrorHttpStatus[ErrorCode.UNKNOWN],
        'Something went wrong.'
      )
    );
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
      new AppError(
        ErrorCode.UNKNOWN,
        ErrorHttpStatus[ErrorCode.UNKNOWN],
        'Something went wrong.'
      )
    );
  });
});
