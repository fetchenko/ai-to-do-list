export const ClientErrorCode = {
  INVALID_REQUEST: 'INVALID_REQUEST',
  AI_INVALID_RESPONSE_FORMAT: 'AI_INVALID_RESPONSE_FORMAT',
  AI_EMPTY_RESPONSE: 'AI_EMPTY_RESPONSE',
  UNKNOWN: 'UNKNOWN',
} as const;

export type ClientErrorCode =
  (typeof ClientErrorCode)[keyof typeof ClientErrorCode];
