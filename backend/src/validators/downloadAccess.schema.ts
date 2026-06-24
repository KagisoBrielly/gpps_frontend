import { z } from 'zod';

export const createDownloadAccessSchema = z.object({
  body: z.object({
    productId: z.string().uuid("Invalid product ID"),
    maxDownloads: z.coerce.number().int().min(1).default(3),
    expiresInDays: z.coerce.number().int().min(1).default(7)
  })
});

export const updateDownloadAccessSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid download access ID")
  }),
  body: z.object({
    maxDownloads: z.coerce.number().int().min(1).optional(),
    expiresAt: z.string().datetime().optional()
  })
});
