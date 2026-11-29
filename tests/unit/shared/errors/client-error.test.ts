import { describe, expect, it } from 'vitest';

import { ClientError } from '@/shared/errors/client-error';

describe('ClientError', () => {
  it('preserves the original code, message, and metadata', () => {
    const metadata = {
      type: 'database',
      name: 'PostgrestError',
      details: 'Key (email) already exists',
      hint: null,
    };

    const error = new ClientError('23505', 'Duplicate key', metadata);

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ClientError);
    expect(error.name).toBe('ClientError');
    expect(error.code).toBe('23505');
    expect(error.message).toBe('Duplicate key');
    expect(error.metadata).toBe(metadata);
  });

  it('supports errors without a Supabase code', () => {
    const error = new ClientError(null, 'Authentication request failed');

    expect(error.code).toBeNull();
    expect(error.message).toBe('Authentication request failed');
    expect(error.metadata).toBeUndefined();
  });
});
