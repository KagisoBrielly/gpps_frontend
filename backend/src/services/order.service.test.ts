import { describe, it, expect, vi, beforeEach } from 'vitest'
import { db } from '@src/lib/db.js'
import * as inventoryService from './inventory.service.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

vi.mock('./inventory.service.js', () => ({
    reserveStock: vi.fn(),
    fulfillStock: vi.fn(),
    releaseStock: vi.fn()
}))

const pgMock = db as any
import { createOrder, getOrderById, updateOrderStatus, deleteOrder } from './order.service.js'
import { faker } from '@faker-js/faker'

describe('Order System Verification', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('generates a complex multi-item transaction successfully and reserves stock', async () => {
        const dummyUserId = faker.string.uuid()
        const dummyAmount = parseFloat(faker.commerce.price({ min: 10, max: 500 }))
        const productId = faker.string.uuid()
        
        const mockClient = {
            query: vi.fn(),
            release: vi.fn()
        }
        pgMock.connect.mockResolvedValue(mockClient as any)

        const mockOrder = {
            id: faker.string.uuid(),
            user_id: dummyUserId,
            total_amount: dummyAmount,
            status: "PENDING",
            payment_ref: null,
            created_at: new Date(),
        }
        const mockItem = {
            id: faker.string.uuid(),
            order_id: mockOrder.id,
            product_id: productId,
            price: dummyAmount,
            quantity: 1
        }

        mockClient.query.mockImplementation(async (queryStr: string) => {
            if (queryStr.includes('INSERT INTO sales.orders')) return { rows: [mockOrder] }
            if (queryStr.includes('INSERT INTO sales.order_item')) return { rows: [mockItem] }
            return { rows: [] }
        })

        const result = await createOrder({
            userId: dummyUserId,
            totalAmount: dummyAmount,
            status: "PENDING",
            items: [
                { productId, price: dummyAmount, quantity: 1 }
            ]
        })

        expect(result.user_id).toBe(dummyUserId)
        expect(result.status).toBe("PENDING")
        expect(mockClient.query).toHaveBeenCalledWith('BEGIN')
        expect(mockClient.query).toHaveBeenCalledWith('COMMIT')
        expect(inventoryService.reserveStock).toHaveBeenCalledWith(productId, 1, expect.any(String), mockClient)
        expect(mockClient.release).toHaveBeenCalled()
    })

    it('retrieves an exact Order transaction ID including associated line items', async () => {
        const fakeId = faker.string.uuid()
        const mockOrder = {
            id: fakeId,
            user_id: faker.string.uuid(),
            total_amount: 10.0,
            status: "PAID",
            payment_ref: null,
            created_at: new Date(),
            user: { id: faker.string.uuid() }
        }

        pgMock.query.mockImplementation(async (queryStr: string) => {
            if (queryStr.includes('FROM sales.orders')) return { rows: [mockOrder] }
            if (queryStr.includes('FROM sales.order_item')) return { rows: [] }
            return { rows: [] }
        })

        const result = await getOrderById(fakeId)
        expect(result?.id).toStrictEqual(fakeId)
    })

    it('updates Order Execution Status dynamically and fulfills stock', async () => {
        const fakeId = faker.string.uuid()
        const productId = faker.string.uuid()
        
        const mockClient = {
            query: vi.fn(),
            release: vi.fn()
        }
        pgMock.connect.mockResolvedValue(mockClient as any)

        const currentOrder = { status: 'PENDING' }
        const items = [{ product_id: productId, quantity: 2 }]
        const updatedOrder = {
            id: fakeId,
            status: "COMPLETED"
        }
        
        mockClient.query.mockImplementation(async (queryStr: string) => {
            if (queryStr.includes('SELECT status FROM sales.orders')) return { rows: [currentOrder] }
            if (queryStr.includes('SELECT product_id, quantity FROM sales.order_item')) return { rows: items }
            if (queryStr.includes('UPDATE sales.orders')) return { rows: [updatedOrder] }
            return { rows: [] }
        })

        const result = await updateOrderStatus(fakeId, "COMPLETED")
        
        expect(inventoryService.fulfillStock).toHaveBeenCalledWith(productId, 2, fakeId, mockClient)
        expect(result.status).toBe("COMPLETED")
        expect(mockClient.query).toHaveBeenCalledWith('COMMIT')
    })
})
