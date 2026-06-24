/**
 * @file auth.api.test.ts
 * Integration tests for the `/api/auth` route group.
 *
 * Strategy: mock the service layer, NOT Prisma.
 * This tests:
 *   ✓ Route is correctly mounted and reachable
 *   ✓ Zod validateRequest middleware rejects bad payloads (400)
 *   ✓ Controller calls the right service function
 *   ✓ Response follows the standard { status, data, message } envelope
 *   ✓ Session cookie is forwarded from Better Auth to the browser
 *   ✓ Service errors (e.g. duplicate email) are surfaced correctly
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('@src/lib/db.js', () => ({
    db: { query: vi.fn(), connect: vi.fn() }
}))

import app from '@src/app.js'

// ── Mock the entire auth service module ───────────────────────────────────────
// We test the HTTP layer only. Service logic is covered by auth.service.test.ts.
vi.mock('@src/services/auth.service.js', () => ({
    signUp:               vi.fn(),
    signIn:               vi.fn(),
    signOut:              vi.fn(),
    getSession:           vi.fn(),
    requestPasswordReset: vi.fn(),
    resetPassword:        vi.fn(),
    setUserRole:          vi.fn(),
}))

import {
    signUp,
    signIn,
    signOut,
    getSession,
    requestPasswordReset,
    resetPassword,
} from '@src/services/auth.service.js'

const mockSignUp               = vi.mocked(signUp)
const mockSignIn               = vi.mocked(signIn)
const mockSignOut              = vi.mocked(signOut)
const mockGetSession           = vi.mocked(getSession)
const mockRequestPasswordReset = vi.mocked(requestPasswordReset)
const mockResetPassword        = vi.mocked(resetPassword)

beforeEach(() => vi.clearAllMocks())

// ─── POST /api/auth/register ───────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
    const validBody = {
        firstName: 'John',
        lastName: 'Citizen',
        email: 'john@example.bw',
        password: 'Secure@1234',
        idNumber: 'ID123',
        idExpiry: '2030-01-01',
        userType: 'CITIZEN',
        idType: 'NATIONAL_ID',
        countryOfOrigin: 'Botswana'
    }

    it('201 — creates a user and returns the standard success envelope', async () => {
        const fakeUser = { id: 'usr-1', name: 'John Citizen', email: validBody.email }
        mockSignUp.mockResolvedValue({
            user: fakeUser,
            headers: new Headers({ 'set-cookie': 'better-auth.session_token=abc; HttpOnly' }),
        } as any)

        const res = await request(app)
            .post('/api/auth/register')
            .send(validBody)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.data.email).toBe(validBody.email)
        expect(res.body.message).toBe('Account created successfully')
        expect(mockSignUp).toHaveBeenCalledWith(
            expect.objectContaining({ 
                email: validBody.email, 
                firstName: 'John', 
                lastName: 'Citizen',
                userType: 'CITIZEN',
                idType: 'NATIONAL_ID',
                countryOfOrigin: 'Botswana'
            })
        )
    })

    it('400 — Zod rejects missing firstName field before controller runs', async () => {
        const { firstName: _, ...bodyWithoutFirstName } = validBody
        const res = await request(app)
            .post('/api/auth/register')
            .send(bodyWithoutFirstName)

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Payload validation failed')
        expect(mockSignUp).not.toHaveBeenCalled() // controller was never reached
    })

    it('400 — Zod rejects a weak password (no uppercase letter)', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ ...validBody, password: 'nouppercase1' })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        // Verify the specific field is named in the error
        const errors: { field: string; message: string }[] = res.body.data
        expect(errors.some(e => e.field.includes('password'))).toBe(true)
        expect(mockSignUp).not.toHaveBeenCalled()
    })

    it('400 — Zod rejects an invalid email format', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ ...validBody, email: 'not-an-email' })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockSignUp).not.toHaveBeenCalled()
    })

    it('400 — controller surfaces service error (e.g. duplicate email)', async () => {
        mockSignUp.mockRejectedValue(new Error('Email already registered'))

        const res = await request(app)
            .post('/api/auth/register')
            .send(validBody)

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Email already registered')
    })
})

// ─── POST /api/auth/login ───────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
    const validBody = { email: 'john@example.bw', password: 'Secure@1234' }

    it('200 — authenticates user and sets session cookie', async () => {
        const fakeSession = { user: { id: 'usr-1', email: validBody.email } }
        mockSignIn.mockResolvedValue({
            session: fakeSession,
            headers: new Headers({ 'set-cookie': 'better-auth.session_token=xyz; HttpOnly' }),
        } as any)

        const res = await request(app)
            .post('/api/auth/login')
            .send(validBody)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.message).toBe('Sign-in successful')
        // Verify the session cookie was forwarded to the browser
        expect(res.headers['set-cookie']).toBeDefined()
        expect(mockSignIn).toHaveBeenCalledWith(
            expect.objectContaining({ email: validBody.email, password: validBody.password })
        )
    })

    it('400 — Zod rejects empty password', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'john@example.bw', password: '' })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockSignIn).not.toHaveBeenCalled()
    })

    it('400 — controller surfaces invalid credentials error', async () => {
        mockSignIn.mockRejectedValue(new Error('Invalid email or password'))

        const res = await request(app)
            .post('/api/auth/login')
            .send(validBody)

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Invalid email or password')
    })
})

// ─── POST /api/auth/logout ──────────────────────────────────────────────────

describe('POST /api/auth/logout', () => {
    it('200 — signs out the user', async () => {
        mockSignOut.mockResolvedValue(undefined as any)

        const res = await request(app)
            .post('/api/auth/logout')
            .set('Cookie', 'better-auth.session_token=xyz')

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.message).toBe('Session terminated successfully')
        expect(mockSignOut).toHaveBeenCalledOnce()
    })

    it('500 — error response when sign-out fails', async () => {
        mockSignOut.mockRejectedValue(new Error('DB failure'))

        const res = await request(app).post('/api/auth/logout')

        expect(res.status).toBe(500)
        expect(res.body.status).toBe('error')
    })
})

// ─── GET /api/auth/session ────────────────────────────────────────────────────

describe('GET /api/auth/session', () => {
    it('200 — returns session data when user is authenticated', async () => {
        const fakeSession = {
            session: { token: 'xyz', expiresAt: new Date() },
            user: { id: 'usr-1', email: 'john@example.bw', role: 'CUSTOMER' },
        }
        mockGetSession.mockResolvedValue(fakeSession as any)

        const res = await request(app)
            .get('/api/auth/session')
            .set('Cookie', 'better-auth.session_token=xyz')

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.data.user.email).toBe('john@example.bw')
    })

    it('400 — fail response when no active session exists', async () => {
        mockGetSession.mockResolvedValue(null)

        const res = await request(app).get('/api/auth/session')

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('No active session found')
    })
})

// ─── POST /api/auth/forgot-password ──────────────────────────────────────────

describe('POST /api/auth/forgot-password', () => {
    const validBody = {
        email: 'john@example.bw',
        redirectTo: 'https://gov.bw/reset-password',
    }

    it('200 — always returns success (prevents email enumeration)', async () => {
        mockRequestPasswordReset.mockResolvedValue(undefined as any)

        const res = await request(app)
            .post('/api/auth/forgot-password')
            .send(validBody)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.message).toMatch(/If that email is registered/)
        expect(mockRequestPasswordReset).toHaveBeenCalledWith(
            validBody.email, validBody.redirectTo
        )
    })

    it('400 — Zod rejects missing redirectTo', async () => {
        const res = await request(app)
            .post('/api/auth/forgot-password')
            .send({ email: 'john@example.bw' })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockRequestPasswordReset).not.toHaveBeenCalled()
    })
})

// ─── POST /api/auth/reset-password ───────────────────────────────────────────

describe('POST /api/auth/reset-password', () => {
    const validBody = { newPassword: 'NewSecure@1234', token: 'valid-reset-token' }

    it('200 — resets the password with a valid token', async () => {
        mockResetPassword.mockResolvedValue(undefined as any)

        const res = await request(app)
            .post('/api/auth/reset-password')
            .send(validBody)

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(res.body.message).toBe('Password reset successfully')
        expect(mockResetPassword).toHaveBeenCalledWith(validBody.newPassword, validBody.token)
    })

    it('400 — Zod rejects a weak new password', async () => {
        const res = await request(app)
            .post('/api/auth/reset-password')
            .send({ newPassword: 'weak', token: 'some-token' })

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(mockResetPassword).not.toHaveBeenCalled()
    })

    it('400 — controller surfaces invalid token error', async () => {
        mockResetPassword.mockRejectedValue(new Error('Invalid or expired token'))

        const res = await request(app)
            .post('/api/auth/reset-password')
            .send(validBody)

        expect(res.status).toBe(400)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Invalid or expired token')
    })
})

// ─── GET /api/health ──────────────────────────────────────────────────────────

describe('GET /api/health', () => {
    it('200 — returns uptime in the standard success envelope', async () => {
        const res = await request(app).get('/api/health')

        expect(res.status).toBe(200)
        expect(res.body.status).toBe('success')
        expect(typeof res.body.data.uptime).toBe('number')
    })
})

// ─── 404 fallback ─────────────────────────────────────────────────────────────

describe('Unknown routes', () => {
    it('404 — returns fail envelope for non-existent routes', async () => {
        const res = await request(app).get('/api/does-not-exist')

        expect(res.status).toBe(404)
        expect(res.body.status).toBe('fail')
        expect(res.body.message).toBe('Route not found')
    })
})
