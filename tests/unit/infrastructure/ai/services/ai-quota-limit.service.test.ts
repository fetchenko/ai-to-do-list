import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkAiQuotaLimit } from '@/infrastructure/ai/services/ai-quota-limit.admin.service';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
}));

vi.mock('@/infrastructure/supabase/admin', () => ({
  supabaseAdmin: {
    from: mocks.from,
  },
}));

describe('checkAiQuotaLimit', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.from.mockReturnValue({
      select: mocks.select,
    });

    mocks.select.mockReturnValue({
      eq: mocks.eq,
    });

    mocks.eq.mockReturnValue({
      eq: mocks.eq,
    });
  });

  it('allows the request when the user is below the quota', async () => {
    mocks.eq.mockReturnValueOnce({
      eq: mocks.eq,
    });

    mocks.eq.mockReturnValueOnce({
      eq: mocks.eq,
    });

    mocks.eq.mockResolvedValue({
      count: 19,
    });

    await expect(checkAiQuotaLimit('user-1', 20)).resolves.toBeUndefined();

    expect(mocks.from).toHaveBeenCalledWith('ai_generations');
  });

  it('throws when the user has reached the quota', async () => {
    mocks.eq.mockReturnValueOnce({
      eq: mocks.eq,
    });

    mocks.eq.mockReturnValueOnce({
      eq: mocks.eq,
    });

    mocks.eq.mockResolvedValue({
      count: 20,
    });

    await expect(checkAiQuotaLimit('user-1', 20)).rejects.toEqual(
      new AppError(ErrorCode.AI_REQUEST_LIMIT, 'Reached limit of AI requests', 'Reached maximum AI requests per user (20)')
    );
  });

  it('allows the request when there are no successful generations', async () => {
    mocks.eq.mockReturnValueOnce({
      eq: mocks.eq,
    });

    mocks.eq.mockReturnValueOnce({
      eq: mocks.eq,
    });

    mocks.eq.mockResolvedValue({
      count: null,
    });

    await expect(checkAiQuotaLimit('user-1', 20)).resolves.toBeUndefined();
  });
});
