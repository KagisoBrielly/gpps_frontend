import { z } from 'zod'
import { ProductType, ProductFormat } from './enums.js'

/**
 * Zod validation boundary intercepting POST /products API requests.
 */
export const createProductSchema = z.object({
    body: z.object({
        title: z.string().min(1, 'Title cannot be empty'),
        price: z.coerce.number().positive('Price must be greater than zero'),
        stock: z.coerce.number().min(0, 'Stock cannot be physically negative').optional(),
        isbn: z.string().optional(),
        description: z.string().optional(),
        type: z.nativeEnum(ProductType, {
            message: 'Invalid product type format'
        }),
        format: z.nativeEnum(ProductFormat, {
            message: 'Invalid product format'
        }),
        isSubscription: z.coerce.boolean().optional(),
        department: z.string().min(1, 'Department name or code is required'),
        category: z.string().min(1, 'Category name is required'),
        familyId: z.string().uuid().optional(),
        editionOrVersion: z.string().optional(),
        metadata: z.string().optional()
    })
})

/**
 * Zod validation boundary intercepting PUT /products/:id API requests.
 */
export const updateProductSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid Product UUID format')
    }),
    body: z.object({
        title: z.string().min(1).optional(),
        price: z.coerce.number().positive().optional(),
        stock: z.coerce.number().min(0).optional(),
        isSubscription: z.coerce.boolean().optional(),
        type: z.nativeEnum(ProductType).optional(),
        format: z.nativeEnum(ProductFormat).optional()
    }).refine(data => Object.keys(data).length > 0, {
        message: 'Must provide at least one field to update'
    })
})

/**
 * Zod parameter validation specifically for specific Product ID fetch or deletes.
 */
export const getProductSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid Product UUID format')
    })
})
