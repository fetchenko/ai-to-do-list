import { describe, expect, it } from 'vitest';

import { isRetryableError } from '@/client/errors/retryable-errors';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ValidationRequestError } from '@/server/errors/app-error';

describe('retryable error mapping', () => {
  it('marks AI timeout errors as retryable', () => {
    expect(
      isRetryableError(new AppError(ErrorCode.AI_GENERATION_TIMEOUT, 'AI generation timed out', 'AI generation timed out'))
    ).toBe(true);
  });

  it('marks validation errors as non-retryable', () => {
    expect(isRetryableError(new ValidationRequestError({}))).toBe(false);
  });
});
