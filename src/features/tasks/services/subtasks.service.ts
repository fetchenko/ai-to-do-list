import { generateKeyBetween } from 'fractional-indexing';
import z from 'zod';

import { API_ROUTES } from '@/app/config/api-routes';
import { mapTaskInsertToDb } from '@/features/tasks/mappers/map-task-to-db';
import { getLastPosition } from '@/features/tasks/repository/tasks.repository';
import { taskSchema } from '@/features/tasks/schema/tasks';
import { SubtaskStreamEvent } from '@/features/tasks/types/subtask-stream-event.types';
import { subtasksResponseSchema } from '@/features/tasks/types/subtasks.schema';
import {
  AiGeneratedTask,
  TaskInsert,
} from '@/features/tasks/types/tasks.types';
import {
  createClient,
  parseSupabaseError,
  toClientError,
} from '@/infrastructure/supabase';
import { AiEmptyResponseError, AiInvalidResponseFormat } from '@/shared/errors/ai-app-error';
import { ClientError } from '@/shared/errors/client-error';
import { ErrorCode } from '@/shared/errors/code';
import { parseApiError } from '@/shared/errors/utils/parse-api-error';
import { readJsonStream } from '@/shared/streams/read-json-stream';

export async function* streamSubtasks(
  taskId: string,
  signal?: AbortSignal
): AsyncGenerator<SubtaskStreamEvent> {
  const response = await fetch(API_ROUTES.streamSubtasks(taskId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw parseApiError(body?.error, response.status);
  }

  if (!response.body) {
    throw new AiEmptyResponseError('Response body is missing');
  }

  yield* readJsonStream<SubtaskStreamEvent>(response.body);
}

export async function generateSubtasks(
  taskId: string
): Promise<AiGeneratedTask[]> {
  const res = await fetch(API_ROUTES.generateSubtasks(taskId), {
    method: 'POST',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);

    throw parseApiError(body?.error, res.status);
  }

  const { data } = await res.json();
  const { data: parsed, success } = subtasksResponseSchema.safeParse(data);

  if (!success) throw new AiInvalidResponseFormat('Invalid AI response format');
  if (!parsed.subtasks?.length) {
    throw new AiEmptyResponseError(
      'No meaningful subtasks could be generated.'
    );
  }

  return parsed.subtasks.map((subtask) => ({
    ...subtask,
    id: crypto.randomUUID(),
  }));
}

export async function saveSubtasks(
  parentTaskId: string,
  subtasks: TaskInsert[]
) {
  const supabase = createClient();
  const lastPosition = await getLastPosition(parentTaskId);
  let prev = lastPosition ?? null;

  const rows = subtasks.map(({ id, ...subtask }) => {
    const result = taskSchema.safeParse(subtask);
    if (!result.success) {
      throw new ClientError(
        ErrorCode.INVALID_REQUEST,
        'Invalid request',
        z.treeifyError(result.error)
      );
    }

    const next = generateKeyBetween(prev, null);
    prev = next;

    return mapTaskInsertToDb({ ...result.data, position: next, parentTaskId });
  });

  const { data, error } = await supabase.from('tasks').insert(rows);
  if (error) {
    const parsedError = parseSupabaseError(error);

    if (parsedError) {
      throw toClientError(parsedError);
    }

    throw error;
  }

  return data;
}
