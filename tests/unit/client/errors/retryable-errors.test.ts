import { describe, expect, it } from 'vitest';

import { isRetryableError } from '@/client/errors/retryable-errors';
import { AiGenerationTimeout } from '@/server/errors/ai-app-error';
import { ValidationRequestError } from '@/server/errors/app-error';

describe('retryable error mapping', () => {
  it('marks AI timeout errors as retryable', () => {
    expect(
      isRetryableError(new AiGenerationTimeout('AI generation timed out'))
    ).toBe(true);
  });

  it('marks validation errors as non-retryable', () => {
    expect(isRetryableError(new ValidationRequestError({}))).toBe(false);
  });
});
