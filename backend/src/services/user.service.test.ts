import { describe, it, expect } from 'vitest'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any
import { getUserById, getUsersByRole, updateUserRole } from './user.service.js'
import { faker } from '@faker-js/faker'

describe('User Service', () => {
    it('should retrieve a user by ID with randomized payload', async () => {
        const fakeId = faker.string.uuid()
        const fakeEmail = faker.internet.email()
        const mockUser = {
            id: fakeId,
            name: faker.person.fullName(),
            email: fakeEmail,
            emailVerified: true,
            image: faker.image.avatar(),
            idNumber: faker.string.alphanumeric(8),
            createdAt: new Date(),
            updatedAt: new Date(),
            role: 'CUSTOMER' as const
        }

        pgMock.query.mockResolvedValue({ rows: [mockUser], rowCount: 1 } as any)

        const result = await getUserById(fakeId)
        expect(result?.email).toBe(fakeEmail)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM auth.users WHERE id = $1'),
            [fakeId]
        )
    })

    it('should fetch all users by a specific role', async () => {
        const mockUsers = [
            {
                id: faker.string.uuid(),
                name: faker.person.fullName(),
                email: faker.internet.email(),
                emailVerified: true,
                image: faker.image.avatar(),
                idNumber: faker.string.alphanumeric(8),
                createdAt: new Date(),
                updatedAt: new Date(),
                role: 'ADMIN' as const
            }
        ]

        pgMock.query.mockResolvedValue({ rows: mockUsers, rowCount: 1 } as any)

        const results = await getUsersByRole('ADMIN')
        expect(results.length).toBe(1)
        expect(results[0]?.role).toBe('ADMIN')
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM auth.users WHERE role = $1'),
            ['ADMIN']
        )
    })

    it('should update a specific user role', async () => {
        const fakeId = faker.string.uuid()
        const updatedUser = {
            id: fakeId,
            name: faker.person.fullName(),
            email: faker.internet.email(),
            emailVerified: true,
            image: null,
            idNumber: null,
            createdAt: new Date(),
            updatedAt: new Date(),
            role: 'LIBRARIAN' as const
        }

        pgMock.query.mockResolvedValue({ rows: [updatedUser], rowCount: 1 } as any)

        const result = await updateUserRole(fakeId, 'LIBRARIAN')
        expect(result.role).toBe('LIBRARIAN')
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE auth.users SET role = $1 WHERE id = $2 RETURNING *'),
            ['LIBRARIAN', fakeId]
        )
    })
})
