import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

export async function parseResponseJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    const error = await response.text();
    const errorDetails = `Failed with error: ${error}, status: ${response.status} `;

    if (response.status === ErrorHttpStatus[ErrorCode.AI_RATE_LIMIT]) {
      throw new AppError(ErrorCode.AI_RATE_LIMIT, 'Failed to generate subtasks by AI', errorDetails);
    }
    if (response.status >= ErrorHttpStatus[ErrorCode.AI_UNAVAILABLE]) {
      throw new AppError(ErrorCode.AI_UNAVAILABLE, 'AI unavailable', errorDetails);
    }

    throw new AppError(ErrorCode.AI_GENERATION_FAILED, 'Failed to generate subtasks by AI', errorDetails);
  }

  let body;

  try {
    body = await response.json();
  } catch (error) {
    throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Invalid AI response format', `Failed to parse response: ${error}`);
  }

  return body;
}
