import { describe, expect, it } from 'vitest';

import { normalizeApiEventError } from '@/infrastructure/ai/utils/normalize-api-event-error';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

describe('normalizeApiEventError', () => {
  it('normalizes an AppError and derives its HTTP status from the code', () => {
    expect(
      normalizeApiEventError(
        new AppError(ErrorCode.AI_UNAVAILABLE, 'AI service is currently unavailable. Please try again later.')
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

    expect(normalizeApiEventError(error)).toEqual({
      code: ErrorCode.AI_GENERATION_TIMEOUT,
      message: 'AI generation timed out. Please try again.',
      status: ErrorHttpStatus[ErrorCode.AI_GENERATION_TIMEOUT],
    });
  });

  it('normalizes an unknown error as a generation failure', () => {
    expect(normalizeApiEventError(new Error('provider failed'))).toEqual({
      code: ErrorCode.AI_GENERATION_FAILED,
      message: 'Failed to generate subtasks. Please try again.',
      status: ErrorHttpStatus[ErrorCode.AI_GENERATION_FAILED],
    });
  });
});
