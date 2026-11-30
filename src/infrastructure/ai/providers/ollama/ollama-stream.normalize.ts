import { normalizeOllamaMetadata } from '@/infrastructure/ai/providers/ollama/ollama.normalize';
import {
  OllamaStreamChunk,
  ollamaStreamChunkSchema,
} from '@/infrastructure/ai/providers/ollama/ollama.schema';
import { parseToolCall } from '@/infrastructure/ai/tools/parse-tool-call';
import { AiTool } from '@/infrastructure/ai/tools/tool-call.types';
import { AiStreamEvent } from '@/infrastructure/ai/types/ai-stream.types';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';
import { readJsonStream } from '@/shared/streams/read-json-stream';

function parseOllamaStreamChunk(rawChunk: unknown): OllamaStreamChunk {
  const result = ollamaStreamChunkSchema.safeParse(rawChunk);

  if (!result.success) {
    throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Invalid AI response format', 'Ollama returned an invalid stream chunk');
  }

  return result.data;
}

export async function* normalizeOllamaStream(
  body: ReadableStream<Uint8Array>,
  tools: AiTool[]
): AsyncIterable<AiStreamEvent> {
  const generatedResults: unknown[] = [];
  let streamCompleted = false;

  for await (const rawChunk of readJsonStream(body)) {
    const chunk = parseOllamaStreamChunk(rawChunk);

    if ('error' in chunk) {
      throw new AppError(ErrorCode.AI_GENERATION_FAILED, 'Failed to generate subtasks by AI', `Ollama stream error: ${chunk.error}`);
    }

    if (chunk.done) {
      streamCompleted = true;

      yield {
        type: 'done',
        metadata: normalizeOllamaMetadata({
          ...chunk,
          response: JSON.stringify(generatedResults),
        }),
      };

      return;
    }

    for (const toolCall of chunk.message?.tool_calls ?? []) {
      const parsedToolCall = parseToolCall(
        {
          index: toolCall.function.index ?? 0,
          id: toolCall.id ?? '',
          name: toolCall.function.name,
          arguments: JSON.stringify(toolCall.function.arguments),
        },
        tools
      );

      if (parsedToolCall.type === 'event') {
        generatedResults.push(parsedToolCall.data);
      }

      yield parsedToolCall;
    }
  }

  if (!streamCompleted) {
    throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Invalid AI response format', 'Ollama stream ended unexpectedly');
  }
}
