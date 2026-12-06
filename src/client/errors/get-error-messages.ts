import { ClientError } from '@/client/errors/client-error';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ClientError || error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong.';
}
