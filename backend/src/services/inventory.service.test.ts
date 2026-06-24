import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as inventoryService from './inventory.service.js'
import { db } from '../lib/db.js'

vi.mock('../lib/db.js', () => ({
    db: {
        query: vi.fn()
    }
}))

describe('Inventory Service', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('addStock', () => {
        it('should add stock and create a transaction for a physical product', async () => {
            // Mock requiresPhysicalStock check
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ product_type: 'PHYSICAL' }] } as any)
            // Mock inventory_level update
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ available_stock: 10, reserved_stock: 0 }] } as any)
            // Mock inventory_transaction insert
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [] } as any)

            const result = await inventoryService.addStock('prod-1', 10)

            expect(result).toEqual({ available_stock: 10, reserved_stock: 0 })
            expect(db.query).toHaveBeenCalledTimes(3)
        })

        it('should throw an error for non-physical products', async () => {
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ product_type: 'DIGITAL' }] } as any)

            await expect(inventoryService.addStock('prod-1', 10)).rejects.toThrow('Cannot add stock to non-physical products')
        })
    })

    describe('reserveStock', () => {
        it('should reserve stock for physical products', async () => {
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ product_type: 'PHYSICAL' }] } as any)
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ available_stock: 0, reserved_stock: 5 }] } as any) // Level update
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [] } as any) // Transaction

            const result = await inventoryService.reserveStock('prod-1', 5)

            expect(result).toEqual({ available_stock: 0, reserved_stock: 5 })
        })

        it('should throw if insufficient stock', async () => {
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ product_type: 'PHYSICAL' }] } as any)
            // Simulating 0 rows returned because WHERE available_stock >= 5 failed
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [] } as any) 

            await expect(inventoryService.reserveStock('prod-1', 5)).rejects.toThrow('Insufficient stock available to reserve')
        })

        it('should return null (skip) for digital products', async () => {
            vi.mocked(db.query).mockResolvedValueOnce({ rows: [{ product_type: 'DIGITAL' }] } as any)

            const result = await inventoryService.reserveStock('prod-1', 5)
            expect(result).toBeNull()
            expect(db.query).toHaveBeenCalledTimes(1) // Only checked product_type
        })
    })
})
