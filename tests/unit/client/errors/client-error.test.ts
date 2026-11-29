import { describe, expect, it } from 'vitest';

import { ClientError } from '@/client/errors/client-error';
import { ErrorCode } from '@/shared/errors/code';

describe('ClientError', () => {
  it('stores the existing application code, message, status, and cause', () => {
    const cause = new Error('request failed');
    const error = new ClientError(ErrorCode.NETWORK_ERROR, 'Unable to connect.', 503, { cause });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ClientError');
    expect(error.code).toBe(ErrorCode.NETWORK_ERROR);
    expect(error.message).toBe('Unable to connect.');
    expect(error.status).toBe(503);
    expect(error.cause).toBe(cause);
  });
});
