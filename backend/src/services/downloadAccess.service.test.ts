import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createDownloadAccess, incrementDownloadCount } from './downloadAccess.service.js'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any

describe('DownloadAccess Service', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should create download access with a token', async () => {
        const mockAccess = { id: 'uuid-1', downloadToken: 'token-123', userId: 'user-1' }
        pgMock.query.mockResolvedValue({ rows: [mockAccess], rowCount: 1 } as any)

        const result = await createDownloadAccess('user-1', 'product-1', 3, 7)
        expect(result).toEqual(mockAccess)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO sales."DownloadAccess"'),
            expect.arrayContaining(['user-1', 'product-1', 3])
        )
    })

    it('should increment download count', async () => {
        const mockAccess = { id: 'uuid-1', downloadCount: 1 }
        pgMock.query.mockResolvedValue({ rows: [mockAccess], rowCount: 1 } as any)

        const result = await incrementDownloadCount('uuid-1')
        expect(result).toEqual(mockAccess)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE sales."DownloadAccess" SET "downloadCount" = "downloadCount" + 1'),
            ['uuid-1']
        )
    })
})
