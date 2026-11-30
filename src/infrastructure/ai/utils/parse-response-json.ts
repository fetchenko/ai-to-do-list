import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

export async function parseResponseJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    if (response.status === ErrorHttpStatus[ErrorCode.AI_RATE_LIMIT]) {
      throw new AppError(ErrorCode.AI_RATE_LIMIT, 'Failed to generate subtasks. Please try again.', errorDetails);
    }
    if (response.status >= ErrorHttpStatus[ErrorCode.AI_UNAVAILABLE]) {
      throw new AppError(ErrorCode.AI_UNAVAILABLE, 'AI service is currently unavailable. Please try again later.', errorDetails);
    }

    throw new AppError(ErrorCode.AI_GENERATION_FAILED, 'Failed to generate subtasks. Please try again.', errorDetails);
  }

  let body;

  try {
    body = await response.json();
  } catch (error) {
    throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Received an invalid response. Please try again.');
  }

  return body;
}
