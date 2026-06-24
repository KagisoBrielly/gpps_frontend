import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import * as familyService from '../services/family.service.js'

vi.mock('../services/family.service.js', () => ({
    createFamily: vi.fn(),
    getFamilies: vi.fn(),
    getFamilyById: vi.fn(),
    updateFamily: vi.fn(),
    deleteFamily: vi.fn()
}))

vi.mock('../middlewares/auth.middleware.js', () => ({
    isAuthenticated: (req: any, res: any, next: any) => next(),
    hasRole: () => (req: any, res: any, next: any) => next(),
}))

describe('Family API', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('POST /api/families', () => {
        it('should create a family', async () => {
            vi.mocked(familyService.createFamily).mockResolvedValueOnce({
                id: 'fam-1',
                name: 'The Gazette',
                description: 'Official Gazette',
                isSubscriptionAvailable: true,
                createdAt: new Date(),
                updatedAt: new Date()
            } as any)

            const res = await request(app)
                .post('/api/families')
                .send({ name: 'The Gazette', description: 'Official Gazette', isSubscriptionAvailable: true })

            expect(res.status).toBe(200)
            expect(res.body.status).toBe('success')
            expect(res.body.data.name).toBe('The Gazette')
        })
    })

    describe('GET /api/families', () => {
        it('should get all families', async () => {
            vi.mocked(familyService.getFamilies).mockResolvedValueOnce([{ id: 'fam-1', name: 'The Gazette' }] as any)
            const res = await request(app).get('/api/families')
            expect(res.status).toBe(200)
            expect(res.body.data[0].name).toBe('The Gazette')
        })
    })
})
