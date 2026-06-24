import { describe, it, expect, vi } from 'vitest'
import { faker } from '@faker-js/faker'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any
import { logAction, getLogsByUser, getLogById, deleteLog } from './auditLog.service.js'

describe('AuditLog Service', () => {
    it('should log a new action', async () => {
        const dummyUserId = faker.string.uuid()
        const dummyAction = 'CREATED_PRODUCT'
        const dummyResource = faker.string.uuid()
        
        const mockLog = {
            id: faker.string.uuid(),
            action: dummyAction,
            userId: dummyUserId,
            resourceId: dummyResource,
            details: null,
            ipAddress: null,
            timestamp: new Date()
        }

        pgMock.query.mockResolvedValue({ rows: [mockLog], rowCount: 1 } as any)

        const result = await logAction(dummyAction, dummyUserId, dummyResource)

        expect(result.action).toBe(dummyAction)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO logs."AuditLog"'),
            expect.arrayContaining([dummyUserId, dummyAction, dummyResource, null, null])
        )
    })

    it('should retrieve logs by user id', async () => {
        const mockLogs = [
            {
                id: 'log-2',
                action: 'DELETED_ORDER',
                userId: 'usr-1',
                resourceId: null,
                details: null,
                ipAddress: null,
                timestamp: new Date()
            }
        ]

        pgMock.query.mockResolvedValue({ rows: mockLogs, rowCount: 1 } as any)

        const results = await getLogsByUser('usr-1')
        expect(results.length).toBe(1)
        expect(results[0]?.action).toBe('DELETED_ORDER')
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM logs."AuditLog" WHERE "userId" = $1 ORDER BY timestamp DESC'),
            ['usr-1']
        )
    })

    it('should retrieve a specific log by id', async () => {
        const mockLog = {
            id: 'log-1',
            action: 'INITIAL_LOGIN',
            userId: 'usr-2',
            resourceId: null,
            details: null,
            ipAddress: null,
            timestamp: new Date()
        }

        pgMock.query.mockResolvedValue({ rows: [mockLog], rowCount: 1 } as any)

        const result = await getLogById('log-1')
        expect(result?.action).toBe('INITIAL_LOGIN')
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM logs."AuditLog" WHERE id = $1'),
            ['log-1']
        )
    })

    it('should delete a specific log', async () => {
        const mockLog = {
            id: 'log-1',
            action: 'ERROR_LOG',
            userId: 'usr-1',
            resourceId: null,
            details: null,
            ipAddress: null,
            timestamp: new Date()
        }

        pgMock.query.mockResolvedValue({ rows: [mockLog], rowCount: 1 } as any)

        const result = await deleteLog('log-1')
        expect(result.id).toBe('log-1')
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('DELETE FROM logs."AuditLog" WHERE id = $1 RETURNING *'),
            ['log-1']
        )
    })
})
