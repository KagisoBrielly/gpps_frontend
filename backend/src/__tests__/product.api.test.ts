/**
 * @file product.api.test.ts
 * Integration tests for the `/api/products` route group.
 *
 * Strategy: mock the product service so we test the HTTP layer only:
 *   ✓ Routes are correctly mounted
 *   ✓ Zod validateRequest middleware rejects invalid payloads
 *   ✓ Controller correctly calls the right service function
 *   ✓ Response follows the standard { status, data, message } envelope
 *   ✓ HTTP status codes are appropriate for each case
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { faker } from '@faker-js/faker'

vi.mock('@src/lib/db.js', () => ({
    db: { query: vi.fn(), connect: vi.fn() }
}))
import { db } from '@src/lib/db.js'
const dbMock = vi.mocked(db)

import app from '@src/app.js'

// ── Mock the product service ───────────────────────────────────────────────────
vi.mock('@src/services/product.service.js', () => ({
    createProduct: vi.fn(),
    getProductById: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
}))

import {
    createProduct,
    getProductById,
    updateProduct,
    deleteProduct,
} from '@src/services/product.service.js'

const mockCreate    = vi.mocked(createProduct)
const mockGetById   = vi.mocked(getProductById)
const mockUpdate    = vi.mocked(updateProduct)
const mockDelete    = vi.mocked(deleteProduct)

beforeEach(() => vi.clearAllMocks())

// ── Shared test data ───────────────────────────────────────────────────────────

const validCreateBody = {
    title: 'Government Gazette Vol. 42',
    price: 25.50,
    type: 'PHYSICAL',
    format: 'PDF',
    department: 'Ministry of Education',
    category: 'Publications',
}

const fakeProduct = {
    id: faker.string.uuid(),
    title: validCreateBody.title,
    price: '25.50',
    product_type: 'PHYSICAL',
    format: 'PDF',
    department_id: faker.string.uuid(),
    category_id: faker.string.uuid(),
    family_id: null,
    isbn: null,
    description: null,
    file_key: null,
    metadata: {},
    publication_date: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
}

// ─── POST /api/products ───────────────────────────────────────────────────────

describe('POST /api/products', () => {
    it('200 — creates a product and returns the success envelope', async () => {
        mockCreate.mockResolvedValue(fakeProduct as any)
        dbMock.query.mockResolvedValue({ rows: [{ id: faker.string.uuid() }] } as any)

        const res = await request(app)
            .post('/api/products')
            .send(validCreateBody)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.data.title).toBe(validCreateBody.title)
        expect(res.body.message).toBe('Product created successfully')
        expect(mockCreate).toHaveBeenCalledOnce()
    })

    it('400 — Zod rejects missing required title field', async () => {
        const { title: _, ...bodyWithoutTitle } = validCreateBody

        const res = await request(app)
            .post('/api/products')
            .send(bodyWithoutTitle)

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Payload validation failed')
        expect(mockCreate).not.toHaveBeenCalled()
    })

    it('400 — Zod rejects invalid product type enum', async () => {
        const res = await request(app)
            .post('/api/products')
            .send({ ...validCreateBody, type: 'INVALID_TYPE' })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        const errors: { field: string; message: string }[] = res.body.data
        expect(errors.some(e => e.field.includes('type'))).toBe(true)
        expect(mockCreate).not.toHaveBeenCalled()
    })

    it('400 — Zod rejects negative price', async () => {
        const res = await request(app)
            .post('/api/products')
            .send({ ...validCreateBody, price: -5 })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockCreate).not.toHaveBeenCalled()
    })

    it('400 — Zod rejects a missing department', async () => {
        const { department: _, ...bodyWithoutDept } = validCreateBody
        const res = await request(app)
            .post('/api/products')
            .send(bodyWithoutDept)

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockCreate).not.toHaveBeenCalled()
    })
})

// ─── GET /api/products/:id ────────────────────────────────────────────────────

describe('GET /api/products/:id', () => {
    it('200 — returns a product by ID', async () => {
        mockGetById.mockResolvedValue(fakeProduct as any)

        const res = await request(app).get(`/api/products/${fakeProduct.id}`)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.data.id).toBe(fakeProduct.id)
        expect(mockGetById).toHaveBeenCalledWith(fakeProduct.id)
    })

    it('404 — fail response when product does not exist', async () => {
        mockGetById.mockResolvedValue(null)

        const res = await request(app).get(`/api/products/${faker.string.uuid()}`)

        expect(res.status).toBe(404)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Product not found')
    })

    it('400 — Zod rejects a non-UUID id param', async () => {
        const res = await request(app).get('/api/products/not-a-valid-uuid')

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockGetById).not.toHaveBeenCalled()
    })
})

// ─── PUT /api/products/:id ────────────────────────────────────────────────────

describe('PUT /api/products/:id', () => {
    it('200 — updates a product and returns new data', async () => {
        const updatedProduct = { ...fakeProduct, title: 'Updated Title' }
        mockUpdate.mockResolvedValue(updatedProduct as any)

        const res = await request(app)
            .put(`/api/products/${fakeProduct.id}`)
            .send({ title: 'Updated Title' })

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.data.title).toBe('Updated Title')
        expect(mockUpdate).toHaveBeenCalledWith(fakeProduct.id, { title: 'Updated Title' })
    })

    it('400 — Zod rejects an empty update body', async () => {
        const res = await request(app)
            .put(`/api/products/${fakeProduct.id}`)
            .send({})

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        // Our schema has a .refine() that requires at least one field
        expect(mockUpdate).not.toHaveBeenCalled()
    })

    it('400 — Zod rejects a negative price value', async () => {
        const res = await request(app)
            .put(`/api/products/${fakeProduct.id}`)
            .send({ price: -10 })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockUpdate).not.toHaveBeenCalled()
    })
})

// ─── DELETE /api/products/:id ─────────────────────────────────────────────────

describe('DELETE /api/products/:id', () => {
    it('200 — deletes a product and returns confirmation', async () => {
        mockGetById.mockResolvedValue(fakeProduct as any)
        mockDelete.mockResolvedValue(fakeProduct as any)

        const res = await request(app).delete(`/api/products/${fakeProduct.id}`)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.message).toBe('Product deleted successfully')
        expect(mockDelete).toHaveBeenCalledWith(fakeProduct.id)
    })

    it('400 — Zod rejects a non-UUID id param', async () => {
        const res = await request(app).delete('/api/products/not-a-uuid')

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockDelete).not.toHaveBeenCalled()
    })
})
