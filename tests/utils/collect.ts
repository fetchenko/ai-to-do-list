export async function collect<T>(iterable: AsyncIterable<T>): Promise<T[]> {
  const result: T[] = [];

  for await (const value of iterable) {
    result.push(value);
  }

  return result;
}

export async function collectReadableStream<T>(
  stream: ReadableStream<T>
): Promise<T[]> {
  const reader = stream.getReader();
  const result: T[] = [];

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      result.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  return result;
}
