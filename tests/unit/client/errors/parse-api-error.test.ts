import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { parseApiError } from '@/client/errors/parse-api-error';
import { ErrorCode } from '@/shared/errors/code';

describe('parseApiError', () => {
  it('converts a valid API error into a ClientError', () => {
    const details = { provider: 'ai' };
    const error = parseApiError({
      code: ErrorCode.AI_UNAVAILABLE,
      message: 'AI unavailable',
      details,
    }, 503);

    expect(error).toBeInstanceOf(ClientError);
    expect(error.code).toBe(ErrorCode.AI_UNAVAILABLE);
    expect(error.message).toBe('AI unavailable');
    expect(error.status).toBe(503);
    expect(error.cause).toBe(details);
  });

  it('returns a safe fallback for an invalid API error', () => {
    const error = parseApiError({ code: 'INVALID_CODE' }, 502);

    expect(error.code).toBe(ErrorCode.UNKNOWN);
    expect(error.message).toBe('Something went wrong.');
    expect(error.status).toBe(502);
  });
});
