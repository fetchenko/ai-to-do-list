import { AIProvider } from '@/infrastructure/ai/providers/ai-provider';
import { normalizeOllamaStream } from '@/infrastructure/ai/providers/ollama/ollama-stream.normalize';
import { normalizeOllamaResponse } from '@/infrastructure/ai/providers/ollama/ollama.normalize';
import { ollamaChatResponseSchema } from '@/infrastructure/ai/providers/ollama/ollama.schema';
import { AiTool } from '@/infrastructure/ai/tools/tool-call.types';
import { AiStreamEvent } from '@/infrastructure/ai/types/ai-stream.types';
import {
  AiGenerationOptions,
  NormilizedAiResponse,
} from '@/infrastructure/ai/types/ai.types';
import { parseResponseJson } from '@/infrastructure/ai/utils/parse-response-json';
import { AppError } from '@/server/errors/app-error';
import { ErrorCode } from '@/server/errors/code';

const OLLAMA_URL = 'http://localhost:11434';
const OLLAMA_MODEL = 'qwen3:8b';

export class OllamaProvider implements AIProvider {
  async generate(
    prompt: string,
    options?: AiGenerationOptions,
    signal?: AbortSignal
  ): Promise<NormilizedAiResponse> {
    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
      body: JSON.stringify({
        prompt,
        model: 'qwen2.5-coder:1.5b',
        stream: false,
        ...(options?.responseSchema && { format: options.responseSchema }),
      }),
    });

    const parsedResponse = await parseResponseJson(response);

    const result = ollamaChatResponseSchema.safeParse(parsedResponse);

    if (!result.success) {
      throw new AppError(ErrorCode.AI_INVALID_RESPONSE_FORMAT, 'Invalid AI response format', `Invalid format of Ollama response: ${result.error}`);
    }

    return normalizeOllamaResponse(result.data);
  }

  async *stream(
    prompt: string,
    tools: AiTool[],
    signal: AbortSignal
  ): AsyncIterable<AiStreamEvent> {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        tools,
        stream: true,
        think: false,
      }),
    });

    if (!response.ok) {
      const body = await response.text();

      throw new AppError(ErrorCode.AI_UNAVAILABLE, 'AI unavailable', body);
    }

    if (!response.body) {
      throw new AppError(ErrorCode.AI_EMPTY_RESPONSE, 'AI response is empty', 'Ollama response has no body');
    }

    yield* normalizeOllamaStream(response.body, tools);
  }
}
