import {
  AiTool,
  PendingToolCall,
} from '@/infrastructure/ai/tools/tool-call.types';
import { AiStreamEvent } from '@/infrastructure/ai/types/ai-stream.types';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

export function parseToolCall(
  toolCall: PendingToolCall,
  tools: AiTool[]
): AiStreamEvent {
  const tool = tools.find(
    ({ function: definition }) => definition.name === toolCall.name
  );

  if (!tool) {
    throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Invalid AI response format', `Unexpected AI tool: ${toolCall.name}`);
  }

  let argumentsObject: unknown;

  try {
    argumentsObject = JSON.parse(toolCall.arguments);
  } catch {
    throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Invalid AI response format', 'AI returned invalid tool arguments');
  }

  return {
    type: 'event',
    data: argumentsObject,
  };
}
