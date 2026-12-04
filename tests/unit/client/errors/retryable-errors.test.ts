import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { ClientErrorCode } from '@/client/errors/code';
import { isRetryableError } from '@/client/errors/retryable-errors';
import { ErrorCode } from '@/server/errors/code';

describe('retryable error mapping', () => {
  it('marks AI timeout client errors as retryable', () => {
    expect(
      isRetryableError(
        new ClientError(ErrorCode.AI_GENERATION_TIMEOUT, 'AI generation timed out')
      )
    ).toBe(true);
  });

  it('marks non-retryable client errors as non-retryable', () => {
    expect(
      isRetryableError(new ClientError(ErrorCode.INVALID_REQUEST, 'Invalid request'))
    ).toBe(false);
  });

  it('does not treat unrelated errors as retryable', () => {
    expect(isRetryableError(new Error('AI generation timed out'))).toBe(false);
    expect(isRetryableError(new ClientError(ClientErrorCode.UNKNOWN, 'Unknown'))).toBe(false);
  });
});
