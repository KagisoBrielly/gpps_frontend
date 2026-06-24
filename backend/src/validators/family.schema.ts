import { z } from 'zod'

export const createFamilySchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Family name is too short'),
        description: z.string().optional(),
        isSubscriptionAvailable: z.boolean().default(false)
    })
})

export const updateFamilySchema = z.object({
    params: z.object({
        familyId: z.string().uuid('Invalid family ID')
    }),
    body: z.object({
        name: z.string().min(2, 'Family name is too short').optional(),
        description: z.string().optional(),
        isSubscriptionAvailable: z.boolean().optional()
    })
})
