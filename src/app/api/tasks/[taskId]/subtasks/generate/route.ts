import { NextResponse } from 'next/server';

import { getCurrentUser } from '@/features/auth/repository/auth.server.repository';
import { getTaskForUser } from '@/features/tasks/repository/tasks.admin.repository';
import {
  type RequestGenSubtasks,
  checkAiQuotaLimit,
  generateSubtasksForTask,
  getAIProvider,
  normalizeApiError,
  parseAiParams,
} from '@/infrastructure/ai';
import { getHttpStatusCode } from '@/server/errors/utils/get-http-status-code';

const AI_TIMEOUT_MS = 60_000;

export async function POST(
  request: Request,
  { params }: { params: Promise<RequestGenSubtasks> }
) {
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(AI_TIMEOUT_MS),
  ]);

  try {
    const { user } = await getCurrentUser();

    const provider = getAIProvider();

    if (provider.quotaLimit !== undefined) {
      await checkAiQuotaLimit(user.id, provider.quotaLimit);
    }

    const { taskId } = await parseAiParams(params);
    const task = await getTaskForUser(taskId, user.id);

    const result = await generateSubtasksForTask({
      task,
      userId: user.id,
      signal: signal,
      provider,
    });

    return NextResponse.json(
      {
        success: true,
        data: { subtasks: result.data.subtasks },
      },
      {
        status: 200,
      }
    );
  } catch (err: unknown) {
    const error = normalizeApiError(err);
    const status = getHttpStatusCode(error.code);

    return NextResponse.json({ error }, { status });
  }
}
