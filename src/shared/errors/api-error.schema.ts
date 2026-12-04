import { z } from 'zod';

import { ErrorCode } from '@/server/errors/code';

export const apiErrorSchema = z.object({
  code: z.enum(ErrorCode),
  message: z.string(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
\n