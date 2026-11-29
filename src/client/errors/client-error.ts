import type { ErrorCode } from '@/shared/errors/code';

export interface ClientErrorOptions {
  status?: number;
  cause?: unknown;
}

export class ClientError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly status?: number,
    options: Pick<ClientErrorOptions, 'cause'> = {}
  ) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = 'ClientError';
  }
}
