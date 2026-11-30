import {
  AiGenerationError,
  AiInvalidResponseFormat,
  AiRateLimitsError,
  AiUnavailableError,
} from '@/server/errors/ai-app-error';
import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

export async function parseResponseJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    const error = await response.text();
    const errorDetails = `Failed with error: ${error}, status: ${response.status} `;

    if (response.status === ErrorHttpStatus[ErrorCode.AI_RATE_LIMIT]) {
      throw new AiRateLimitsError(errorDetails);
    }
    if (response.status >= ErrorHttpStatus[ErrorCode.AI_UNAVAILABLE]) {
      throw new AiUnavailableError(errorDetails);
    }

    throw new AiGenerationError(errorDetails);
  }

  let body;

  try {
    body = await response.json();
  } catch (error) {
    throw new AiInvalidResponseFormat(`Failed to parse response: ${error}`);
  }

  return body;
}
