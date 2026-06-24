import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import app from '@src/app.js'
import * as inventoryService from '../services/inventory.service.js'

vi.mock('../services/inventory.service.js', () => ({
    addStock: vi.fn(),
    getInventoryLevel: vi.fn()
}))

vi.mock('../middleware/auth.js', () => ({
    requireAuth: (req: any, res: any, next: any) => next(),
    requireRole: () => (req: any, res: any, next: any) => next(),
}))

describe('Inventory API', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('POST /api/inventory/add-stock', () => {
        it('should add stock successfully', async () => {
            vi.mocked(inventoryService.addStock).mockResolvedValueOnce({
                product_id: 'prod-1',
                available_stock: 50,
                reserved_stock: 0
            } as any)

            const res = await request(app)
                .post('/api/inventory/add-stock')
                .send({ productId: 'prod-1', quantity: 50 })

            expect(res.status).toBe(200)
            expect(res.body.status).toBe('success')
            expect(res.body.data.available_stock).toBe(50)
            expect(inventoryService.addStock).toHaveBeenCalledWith('prod-1', 50, undefined)
        })

        it('should fail if productId is missing', async () => {
            const res = await request(app)
                .post('/api/inventory/add-stock')
                .send({ quantity: 50 })

            expect(res.status).toBe(400)
            expect(res.body.status).toBe('fail')
        })
    })

    describe('GET /api/inventory/:productId', () => {
        it('should get stock levels', async () => {
            vi.mocked(inventoryService.getInventoryLevel).mockResolvedValueOnce({
                product_id: 'prod-1',
                available_stock: 50,
                reserved_stock: 0
            } as any)

            const res = await request(app).get('/api/inventory/prod-1')

            expect(res.status).toBe(200)
            expect(res.body.data.available_stock).toBe(50)
        })
    })
})
