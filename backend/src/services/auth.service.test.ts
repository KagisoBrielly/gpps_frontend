import { describe, it, expect, vi, beforeEach } from 'vitest'
import { faker } from '@faker-js/faker'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any
// ── Mock Better Auth's auth instance ─────────────────────────────────────────
// We replace `auth.api.*` with vi.fn() stubs so tests never touch the real
// Better Auth runtime (no DB connection, no password hashing, no emails sent).
vi.mock('@src/lib/auth.js', () => ({
    auth: {
        api: {
            signUpEmail:          vi.fn(),
            signInEmail:          vi.fn(),
            signOut:              vi.fn(),
            getSession:           vi.fn(),
            requestPasswordReset: vi.fn(),
            resetPassword:        vi.fn(),
        },
    },
}))

// Mock better-auth/api so isAPIError is controllable in error-path tests
vi.mock('better-auth/api', () => ({
    isAPIError: vi.fn(() => false), // default: treat errors as non-API errors
}))

import { auth } from '@src/lib/auth.js'
import { isAPIError } from 'better-auth/api'
import {
    signUp,
    signIn,
    signOut,
    getSession,
    requestPasswordReset,
    resetPassword,
    setUserRole,
} from './auth.service.js'

// Typed handles to the mock fns via vi.mocked() — the correct way to get
// proper MockInstance types without unsafe casting.
const mockSignUpEmail          = vi.mocked(auth.api.signUpEmail)
const mockSignInEmail          = vi.mocked(auth.api.signInEmail)
const mockSignOut              = vi.mocked(auth.api.signOut)
const mockGetSession           = vi.mocked(auth.api.getSession)
const mockRequestPasswordReset = vi.mocked(auth.api.requestPasswordReset)
const mockResetPassword        = vi.mocked(auth.api.resetPassword)
const mockIsAPIError           = vi.mocked(isAPIError)

beforeEach(() => {
    vi.clearAllMocks()
    mockIsAPIError.mockReturnValue(false) // reset to "non-API error" default
})

// ─── signUp ───────────────────────────────────────────────────────────────────

describe('signUp', () => {
    it('calls auth.api.signUpEmail with correct body and returns user + headers', async () => {
        const fakeUser = { id: faker.string.uuid(), name: faker.person.fullName(), email: faker.internet.email() }
        const fakeHeaders = new Headers({ 'set-cookie': 'session=abc123; HttpOnly' })

        mockSignUpEmail.mockResolvedValue({ response: fakeUser, headers: fakeHeaders } as any)

        const input = { 
            firstName: 'Jane', 
            lastName: 'Doe', 
            email: fakeUser.email, 
            password: 'Password@1!',
            idNumber: 'ID123',
            idExpiry: '2030-01-01',
            userType: 'CITIZEN',
            idType: 'NATIONAL_ID',
            countryOfOrigin: 'Botswana'
        }
        const result = await signUp(input)

        expect(mockSignUpEmail).toHaveBeenCalledWith({
            returnHeaders: true,
            body: { 
                name: 'Jane Doe', 
                firstName: 'Jane',
                lastName: 'Doe',
                email: input.email, 
                password: input.password,
                idNumber: input.idNumber,
                idExpiry: input.idExpiry,
                userType: input.userType,
                idType: input.idType,
                countryOfOrigin: input.countryOfOrigin
            },
        })
        expect(result.user).toEqual(fakeUser)
        expect(result.headers).toBe(fakeHeaders)
    })

    it('re-throws a clean Error when Better Auth returns an APIError', async () => {
        mockIsAPIError.mockReturnValue(true)
        const apiErr = { message: 'Email already registered' }
        mockSignUpEmail.mockRejectedValue(apiErr)

        await expect(signUp({ firstName: 'X', lastName: 'Y', email: 'x@x.com', password: 'Password@1!', idNumber: '1', idExpiry: '2', userType: 'CITIZEN', idType: 'NATIONAL_ID' }))
            .rejects.toThrow('Email already registered')
    })

    it('re-throws unknown errors without wrapping', async () => {
        mockIsAPIError.mockReturnValue(false)
        const rawErr = new Error('DB connection lost')
        mockSignUpEmail.mockRejectedValue(rawErr)

        await expect(signUp({ firstName: 'X', lastName: 'Y', email: 'x@x.com', password: 'Password@1!', idNumber: '1', idExpiry: '2', userType: 'CITIZEN', idType: 'NATIONAL_ID' }))
            .rejects.toThrow('DB connection lost')
    })
})

// ─── signIn ───────────────────────────────────────────────────────────────────

describe('signIn', () => {
    it('calls auth.api.signInEmail with body and forwarded request headers', async () => {
        const fakeSession = { token: faker.string.uuid(), user: { id: faker.string.uuid() } }
        const fakeResponseHeaders = new Headers({ 'set-cookie': 'session=def456; HttpOnly' })
        const fakeRequestHeaders  = new Headers({ cookie: 'cf-ip=1.2.3.4' })

        mockSignInEmail.mockResolvedValue({ response: fakeSession, headers: fakeResponseHeaders } as any)

        const result = await signIn({
            email: faker.internet.email(),
            password: 'Password@1!',
            requestHeaders: fakeRequestHeaders,
        })

        expect(mockSignInEmail).toHaveBeenCalledWith(
            expect.objectContaining({
                returnHeaders: true,
                headers: fakeRequestHeaders,
            })
        )
        expect(result.session).toEqual(fakeSession)
        expect(result.headers).toBe(fakeResponseHeaders)
    })

    it('throws a clean Error on invalid credentials (APIError)', async () => {
        mockIsAPIError.mockReturnValue(true)
        mockSignInEmail.mockRejectedValue({ message: 'Invalid email or password' })

        await expect(signIn({ email: 'a@b.com', password: 'wrong', requestHeaders: new Headers() }))
            .rejects.toThrow('Invalid email or password')
    })
})

// ─── signOut ──────────────────────────────────────────────────────────────────

describe('signOut', () => {
    it('calls auth.api.signOut with the forwarded request headers', async () => {
        mockSignOut.mockResolvedValue({ success: true } as any)
        const headers = new Headers({ cookie: 'session=abc123' })

        await signOut(headers)

        expect(mockSignOut).toHaveBeenCalledWith({ headers })
    })

    it('rethrows an APIError as a clean Error', async () => {
        mockIsAPIError.mockReturnValue(true)
        mockSignOut.mockRejectedValue({ message: 'Session not found' })

        await expect(signOut(new Headers())).rejects.toThrow('Session not found')
    })
})

// ─── getSession ───────────────────────────────────────────────────────────────

describe('getSession', () => {
    it('returns session data when user is authenticated', async () => {
        const fakeSession = { session: { id: faker.string.uuid(), token: faker.string.uuid(), expiresAt: new Date(), createdAt: new Date(), updatedAt: new Date(), userId: faker.string.uuid() }, user: { id: faker.string.uuid(), email: faker.internet.email() } }
        mockGetSession.mockResolvedValue(fakeSession as any)

        const result = await getSession(new Headers({ cookie: 'session=abc123' }))

        expect(result).toEqual(fakeSession)
    })

    it('returns null instead of throwing when no session exists (APIError)', async () => {
        mockIsAPIError.mockReturnValue(true)
        mockGetSession.mockRejectedValue({ message: 'Unauthorized' })

        const result = await getSession(new Headers())
        expect(result).toBeNull()
    })
})

// ─── requestPasswordReset ─────────────────────────────────────────────────────

describe('requestPasswordReset', () => {
    it('calls auth.api.requestPasswordReset with email and redirectTo', async () => {
        mockRequestPasswordReset.mockResolvedValue({ status: true, message: 'ok' } as any)
        const email      = faker.internet.email()
        const redirectTo = 'https://gov.bw/reset-password'

        await requestPasswordReset(email, redirectTo)

        expect(mockRequestPasswordReset).toHaveBeenCalledWith({
            body: { email, redirectTo },
        })
    })

    it('throws a clean Error when Better Auth raises an APIError', async () => {
        mockIsAPIError.mockReturnValue(true)
        mockRequestPasswordReset.mockRejectedValue({ message: 'Too many reset requests' })

        await expect(requestPasswordReset('a@b.com', 'https://any.url'))
            .rejects.toThrow('Too many reset requests')
    })
})

// ─── resetPassword ────────────────────────────────────────────────────────────

describe('resetPassword', () => {
    it('calls auth.api.resetPassword with newPassword and token', async () => {
        mockResetPassword.mockResolvedValue({ status: true } as any)
        const token       = faker.string.uuid()
        const newPassword = 'NewSecure@9!'

        await resetPassword(newPassword, token)

        expect(mockResetPassword).toHaveBeenCalledWith({
            body: { newPassword, token },
        })
    })

    it('throws a clean Error when the reset token is invalid (APIError)', async () => {
        mockIsAPIError.mockReturnValue(true)
        mockResetPassword.mockRejectedValue({ message: 'Invalid or expired token' })

        await expect(resetPassword('NewPwd@1!', 'bad-token'))
            .rejects.toThrow('Invalid or expired token')
    })
})

// ─── setUserRole ──────────────────────────────────────────────────────────────

describe('setUserRole', () => {
    it('updates the user role via raw SQL (not via Better Auth API)', async () => {
        const fakeUserId = faker.string.uuid()
        const updatedUser = {
            id: fakeUserId,
            name: faker.person.fullName(),
            email: faker.internet.email(),
            emailVerified: true,
            image: null,
            idNumber: null,
            idExpiry: null,
            role: 'ADMIN',
            createdAt: new Date(),
            updatedAt: new Date(),
        }

        pgMock.query.mockResolvedValue({ rows: [updatedUser], rowCount: 1 } as any)

        const result = await setUserRole(fakeUserId, 'ADMIN')

        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE auth."user" SET role = $1 WHERE id = $2 RETURNING *'),
            ['ADMIN', fakeUserId]
        )
        expect(result.role).toBe('ADMIN')
        // Critically: Better Auth API must NOT have been called — roles are app-level only
        expect(mockSignUpEmail).not.toHaveBeenCalled()
    })
})
