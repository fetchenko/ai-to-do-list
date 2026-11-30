import { ErrorCode } from '@/server/errors/code';
import { ErrorHttpStatus } from '@/server/errors/http-status-map';

export function getHttpStatusCode(code: ErrorCode) {
  return ErrorHttpStatus[code] || ErrorHttpStatus.AI_GENERATION_FAILED;
}
