import { z } from 'zod';

export const getAuditLogsSchema = z.object({
  query: z.object({
    userId: z.string().uuid("Invalid user ID").optional()
  })
});
