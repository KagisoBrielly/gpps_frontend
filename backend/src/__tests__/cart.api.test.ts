import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

// Mock middlewares before importing app
vi.mock('@src/middlewares/auth.middleware.js', () => ({
    isAuthenticated: vi.fn((req: any, res: any, next: any) => {
        req.user = { id: 'test-user-id', role: 'CUSTOMER' }
        next()
    }),
    hasRole: vi.fn(() => (req: any, res: any, next: any) => next())
}))

import app from '@src/app.js'
import * as cartService from '@src/services/cart.service.js'
import * as authService from '@src/services/auth.service.js'

// Mock dependencies
vi.mock('@src/services/cart.service.js')
vi.mock('@src/services/order.service.js', () => ({
    checkoutCart: vi.fn().mockResolvedValue({ id: 'test-order-id', total_amount: 50.00 })
}))

describe('Cart API Endpoints', () => {
    const mockUserId = 'test-user-id'
    const mockCart = {
        id: 'test-cart-id',
        userId: mockUserId,
        items: []
    }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('GET /api/cart', () => {
        it('should return the user cart', async () => {
            vi.mocked(cartService.getCart).mockResolvedValue(mockCart)

            const res = await request(app)
                .get('/api/cart')
                .set('Authorization', 'Bearer valid-token')

            expect(res.status).toBe(200)
            expect(res.body.status).toBe('success')
            expect(res.body.data).toEqual(mockCart)
            expect(cartService.getCart).toHaveBeenCalledWith(mockUserId)
        })
    })

    describe('POST /api/cart/items', () => {
        it('should add an item to the cart', async () => {
            vi.mocked(cartService.addCartItem).mockResolvedValue({ ...mockCart, items: [{ productId: 'p1', quantity: 1 } as any] })

            const res = await request(app)
                .post('/api/cart/items')
                .set('Authorization', 'Bearer valid-token')
                .send({ productId: 'p1', quantity: 1 })

            expect(res.status).toBe(200)
            expect(res.body.data.items).toHaveLength(1)
            expect(cartService.addCartItem).toHaveBeenCalledWith(mockUserId, 'p1', 1)
        })

        it('should reject invalid input', async () => {
            const res = await request(app)
                .post('/api/cart/items')
                .set('Authorization', 'Bearer valid-token')
                .send({ productId: 'p1' }) // Missing quantity

            expect(res.status).toBe(400)
        })
    })

    describe('POST /api/cart/checkout', () => {
        it('should checkout successfully', async () => {
            const res = await request(app)
                .post('/api/cart/checkout')
                .set('Authorization', 'Bearer valid-token')

            expect(res.status).toBe(201)
            expect(res.body.data.id).toBe('test-order-id')
        })
    })
})
