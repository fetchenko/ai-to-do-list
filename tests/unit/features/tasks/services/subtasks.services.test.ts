import { collect } from '@tests/utils/collect';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getLastPosition } from '@/features/tasks/repository/tasks.repository';
import {
  saveSubtasks,
  streamSubtasks,
} from '@/features/tasks/services/subtasks.service';
import { createClient } from '@/infrastructure/supabase/client';

vi.mock('@/features/tasks/repository/tasks.repository', () => ({
  getLastPosition: vi.fn(),
}));

vi.mock('@/infrastructure/supabase/client', () => ({
  createClient: vi.fn(),
}));

const mockedGetLastPosition = vi.mocked(getLastPosition);
const mockedCreateClient = vi.mocked(createClient);

describe('streamSubtasks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('yields stream events, including the completion event', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        [
          JSON.stringify({
            type: 'event',
            data: {
              title: 'Research phones',
              description: 'Compare available options',
            },
          }),
          JSON.stringify({
            type: 'done',
          }),
        ].join('\n'),
        { headers: { 'Content-Type': 'application/x-ndjson' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    expect(await collect(streamSubtasks('task-1'))).toEqual([
      {
        type: 'event',
        data: {
          title: 'Research phones',
          description: 'Compare available options',
        },
      },
      { type: 'done' },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/tasks/task-1/subtasks/stream',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: undefined,
      }
    );
  });

  it('throws a native Error when the API responds with an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'AI_UNAVAILABLE',
              status: 503,
              message: 'AI unavailable',
              details: { provider: 'deepseek' },
            },
          }),
          { status: 503 }
        )
      )
    );

    await expect(collect(streamSubtasks('task-1'))).rejects.toEqual(
      new Error('AI unavailable')
    );
  });

  it('throws a native Error when the response body is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    );

    await expect(collect(streamSubtasks('task-1'))).rejects.toEqual(
      new Error("We couldn't receive the generated subtasks.")
    );
  });
});

describe('saveSubtasks', () => {
  it('parses Supabase errors before throwing a native Error', async () => {
    mockedGetLastPosition.mockResolvedValue(null);
    const insert = vi.fn().mockResolvedValue({
      data: null,
      error: {
        code: '23505',
        message: 'Duplicate key',
        details: null,
        hint: null,
      },
    });
    mockedCreateClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ insert }),
    } as never);

    await expect(saveSubtasks('parent-1', [])).rejects.toEqual(
      new Error('Duplicate key')
    );
  });
});
