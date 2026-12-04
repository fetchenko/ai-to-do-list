import { describe, expect, it } from 'vitest';

import { normalizeApiError } from '@/infrastructure/ai/utils/normalize-api-error';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

describe('normalizeApiError', () => {
  it('normalizes an AppError and derives its HTTP status from the code', () => {
    expect(
      normalizeApiError(
        new AppError(ErrorCode.AI_UNAVAILABLE, 'Provider unavailable', {
          provider: 'deepseek',
        })
      )
    ).toEqual({
      code: ErrorCode.AI_UNAVAILABLE,
      message: 'Provider unavailable',
      status: 503,
    });
  });

  it('normalizes an abort error as a timeout', () => {
    const error = new Error('aborted');
    error.name = 'AbortError';

    expect(normalizeApiError(error)).toEqual({
      code: ErrorCode.AI_GENERATION_TIMEOUT,
      message: 'AI request timed out',
      status: ErrorHttpStatus[ErrorCode.AI_GENERATION_TIMEOUT],
    });
  });

  it('normalizes an unknown error as a generation failure', () => {
    expect(normalizeApiError(new Error('provider failed'))).toEqual({
      code: ErrorCode.AI_GENERATION_FAILED,
      message: 'AI generation failed',
      status: ErrorHttpStatus[ErrorCode.AI_GENERATION_FAILED],
    });
  });
});
