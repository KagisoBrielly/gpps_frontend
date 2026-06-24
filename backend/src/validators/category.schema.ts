import { z } from 'zod'

export const createCategorySchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Category name is required')
    })
})

export const updateCategorySchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid category ID')
    }),
    body: z.object({
        name: z.string().min(1, 'Category name is required')
    })
})

export const getCategorySchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid category ID')
    })
})
