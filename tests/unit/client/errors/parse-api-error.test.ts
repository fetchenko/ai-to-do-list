import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { ClientErrorCode } from '@/client/errors/code';
import { parseApiError } from '@/client/errors/parse-api-error';
import { ErrorCode } from '@/server/errors/code';

describe('parseApiError', () => {
  it('parses a valid API error into a ClientError and preserves details', () => {
    expect(
      parseApiError({
        code: ErrorCode.AI_UNAVAILABLE,
        message: 'AI unavailable',
        details: { provider: 'deepseek' },
      })
    ).toEqual(
      new ClientError(ErrorCode.AI_UNAVAILABLE, 'AI unavailable', {
        provider: 'deepseek',
      })
    );
  });

  it('ignores a legacy status field in the API error body', () => {
    expect(
      parseApiError({
        code: ErrorCode.AI_UNAVAILABLE,
        status: 500,
        message: 'AI unavailable',
      })
    ).toEqual(new ClientError(ErrorCode.AI_UNAVAILABLE, 'AI unavailable'));
  });

  it('parses an API error without details', () => {
    expect(
      parseApiError({
        code: ErrorCode.AI_GENERATION_TIMEOUT,
        message: 'AI request timed out',
      })
    ).toEqual(
      new ClientError(ErrorCode.AI_GENERATION_TIMEOUT, 'AI request timed out')
    );
  });

  it('returns UNKNOWN for invalid API error codes', () => {
    expect(
      parseApiError({ code: 'INVALID_CODE', message: 'AI unavailable' })
    ).toEqual(new ClientError(ClientErrorCode.UNKNOWN, 'Something went wrong.'));
  });

  it.each([
    null,
    undefined,
    'AI unavailable',
    { code: ErrorCode.AI_UNAVAILABLE },
  ])('returns UNKNOWN for invalid input: %s', (input) => {
    expect(parseApiError(input)).toEqual(
      new ClientError(ClientErrorCode.UNKNOWN, 'Something went wrong.')
    );
  });
});
