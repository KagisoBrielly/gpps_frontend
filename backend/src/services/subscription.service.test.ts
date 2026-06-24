import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSubscription, getSubscriptionById } from './subscription.service.js'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any

describe('Subscription Service', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should create a subscription', async () => {
        const mockSub = { id: 'uuid-1', userId: 'user-1', planType: 'GAZETTE', endDate: new Date() }
        pgMock.query.mockResolvedValue({ rows: [mockSub], rowCount: 1 } as any)

        const result = await createSubscription('user-1', 'GAZETTE', mockSub.endDate)
        expect(result).toEqual(mockSub)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO sales."Subscription"'),
            expect.arrayContaining(['user-1', 'GAZETTE', mockSub.endDate])
        )
    })

    it('should get a subscription by id', async () => {
        const mockSub = { id: 'uuid-1', userId: 'user-1', planType: 'GAZETTE' }
        pgMock.query.mockResolvedValue({ rows: [mockSub], rowCount: 1 } as any)

        const result = await getSubscriptionById('uuid-1')
        expect(result).toEqual(mockSub)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT s.*, row_to_json(u.*) as user'),
            ['uuid-1']
        )
    })
})
