export class ClientError extends Error {
  constructor(
    public readonly code: string | null,
    message: string,
    public readonly metadata?: unknown
  ) {
    super(message);
    this.name = 'ClientError';
  }
}
