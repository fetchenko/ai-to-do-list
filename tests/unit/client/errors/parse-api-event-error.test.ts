import { describe, expect, it } from 'vitest';

import { parseApiEventError } from '@/client/errors/parse-api-event-error';
import { ErrorCode } from '@/server/errors/code';

describe('parseApiEventError', () => {
  it('converts a valid stream error payload to a native Error', () => {
    const error = parseApiEventError({
      code: ErrorCode.AI_UNAVAILABLE,
      status: 503,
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
    expect(parseApiEventError({ code: 'INVALID_CODE' })).toEqual(
      new Error('Something went wrong.')
    );
  });

  it.each([null, undefined, {}, { code: ErrorCode.AI_UNAVAILABLE }])(
    'returns a generic Error for invalid input: %s',
    (input) => {
      expect(parseApiEventError(input)).toEqual(
        new Error('Something went wrong.')
      );
    }
  );
});
