import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createDepartment, getDepartmentById } from './department.service.js'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any

describe('Department Service', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should create a department', async () => {
        const mockDept = { id: 'uuid-1', name: 'IT', code: 'IT-01' }
        pgMock.query.mockResolvedValue({ rows: [mockDept], rowCount: 1 })

        const result = await createDepartment('IT', 'IT-01')
        expect(result).toEqual(mockDept)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO inventory.department'),
            expect.arrayContaining(['IT', 'IT-01'])
        )
    })

    it('should get a department by id', async () => {
        const mockDept = { id: 'uuid-1', name: 'IT', code: 'IT-01' }
        pgMock.query.mockResolvedValue({ rows: [mockDept], rowCount: 1 })

        const result = await getDepartmentById('uuid-1')
        expect(result).toEqual(mockDept)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM inventory.department'),
            ['uuid-1']
        )
    })
})
