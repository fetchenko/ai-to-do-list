import { describe, expect, it } from 'vitest';

import { parseApiError } from '@/client/errors/parse-api-error';
import { ErrorCode } from '@/server/errors/code';

describe('parseApiError', () => {
  it('converts a valid API error payload to a native Error', () => {
    const error = parseApiError({
      code: ErrorCode.AI_UNAVAILABLE,
      message: 'Subtask generation is temporarily unavailable.',
      details: { provider: 'internal' },
    });

    expect(error).toBeInstanceOf(Error);
    expect(error.constructor).toBe(Error);
    expect(error.message).toBe(
      'Subtask generation is temporarily unavailable.'
    );
  });

  it('returns a generic Error for an invalid payload', () => {
    expect(parseApiError({ code: 'INVALID_CODE' })).toEqual(
      new Error('Something went wrong.')
    );
  });

  it.each([null, undefined, 'invalid', { code: ErrorCode.AI_UNAVAILABLE }])(
    'returns a generic Error for invalid input: %s',
    (input) => {
      expect(parseApiError(input)).toEqual(
        new Error('Something went wrong.')
      );
    }
  );
});
