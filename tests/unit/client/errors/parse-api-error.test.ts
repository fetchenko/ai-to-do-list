import { describe, expect, it } from 'vitest';

import { parseApiError } from '@/client/errors/parse-api-error';
import { ErrorCode } from '@/server/errors/code';

describe('parseApiError', () => {
  it('maps API error details to metadata', () => {
    expect(
      parseApiError({
        code: ErrorCode.AI_UNAVAILABLE,
        message: 'AI unavailable',
        details: { provider: 'deepseek' },
      })
    ).toEqual({
      code: ErrorCode.AI_UNAVAILABLE,
      message: 'AI unavailable',
      metadata: { provider: 'deepseek' },
    });
  });

  it('parses an API error without optional details', () => {
    expect(
      parseApiError({
        code: ErrorCode.AI_GENERATION_TIMEOUT,
        message: 'AI request timed out',
      })
    ).toEqual({
      code: ErrorCode.AI_GENERATION_TIMEOUT,
      message: 'AI request timed out',
      metadata: undefined,
    });
  });

  it('strips fields not defined by the API error schema', () => {
    expect(
      parseApiError({
        code: ErrorCode.AI_UNAVAILABLE,
        status: 500,
        message: 'AI unavailable',
      })
    ).toEqual({
      code: ErrorCode.AI_UNAVAILABLE,
      message: 'AI unavailable',
      metadata: undefined,
    });
  });

  it.each([
    null,
    undefined,
    'AI unavailable',
    { code: 'INVALID_CODE', message: 'AI unavailable' },
    { code: ErrorCode.AI_UNAVAILABLE },
  ])('returns null for invalid input: %s', (input) => {
    expect(parseApiError(input)).toBeNull();
  });
});
