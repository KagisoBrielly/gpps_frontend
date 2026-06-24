import { z } from 'zod';
import { SubscriptionStatus } from './enums.js';

export const createSubscriptionSchema = z.object({
  body: z.object({
    userId: z.string().uuid("Invalid user ID"),
    planType: z.string().min(2, "Plan type required"),
    endDate: z.string().datetime("Must be a valid ISO datetime")
  })
});

export const updateSubscriptionSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid subscription ID")
  }),
  body: z.object({
    status: z.nativeEnum(SubscriptionStatus).optional(),
    endDate: z.string().datetime().optional()
  })
});
