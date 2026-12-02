import { describe, expect, it } from 'vitest';

import { getFriendlyErrorMessage } from '@/shared/errors/error-messages';

describe('getFriendlyErrorMessage', () => {
  it('returns the message from a native Error', () => {
    expect(getFriendlyErrorMessage(new Error('Request failed'))).toBe(
      'Request failed'
    );
  });

  it('returns a network message for a TypeError', () => {
    expect(getFriendlyErrorMessage(new TypeError('fetch failed'))).toBe(
      'Network error — check your connection.'
    );
  });

  it.each([new Error(''), null, undefined, 'unknown'])(
    'returns a generic message when there is no useful Error message',
    (error) => {
      expect(getFriendlyErrorMessage(error)).toBe('Something went wrong.');
    }
  );
});
