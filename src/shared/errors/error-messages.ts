export function getFriendlyErrorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return 'Network error — check your connection.';
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return 'Something went wrong.';
}
