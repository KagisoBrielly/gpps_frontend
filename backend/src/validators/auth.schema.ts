import { z } from 'zod'
import { Role } from './enums.js'

/**
 * Raw Zod schema for the sign-up body.
 */
export const signUpBodySchema = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Must be a valid email address'),
    idNumber: z.string().min(1, 'ID Number is required'),
    idExpiry: z.string().min(1, 'ID Expiry is required'),
    userType: z.enum(['CITIZEN', 'NON_CITIZEN']).default('CITIZEN'),
    idType: z.enum(['NATIONAL_ID', 'PASSPORT', 'RESIDENCE_PERMIT']).default('NATIONAL_ID'),
    countryOfOrigin: z.string().optional(),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
})

/**
 * Zod schema validating registration payloads hitting POST /auth/sign-up.
 */
export const signUpSchema = z.object({
    body: signUpBodySchema
})

/**
 * Raw Zod schema for the sign-in body.
 */
export const signInBodySchema = z.object({
    email: z.string().email('Must be a valid email address'),
    password: z.string().min(1, 'Password is required'),
})

/**
 * Zod schema validating login payloads hitting POST /auth/sign-in.
 */
export const signInSchema = z.object({
    body: signInBodySchema
})

/**
 * Zod schema validating role-change requests from admin endpoints.
 * Only admins should ever reach a controller that uses this schema.
 */
export const changeRoleSchema = z.object({
    params: z.object({
        userId: z.string().min(1, 'User ID is required'),
    }),
    body: z.object({
        role: z.nativeEnum(Role, { message: 'Invalid role value' }),
    })
})

/**
 * Zod schema for password-reset initiation (sends email link).
 */
export const requestPasswordResetSchema = z.object({
    body: z.object({
        email: z.string().email('Must be a valid email address'),
        redirectTo: z.string().url('Must be a valid redirect URL'),
    })
})

/**
 * Zod schema for completing a password reset with the token from the email link.
 */
export const resetPasswordSchema = z.object({
    body: z.object({
        newPassword: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number'),
        token: z.string().min(1, 'Reset token is required'),
    })
})
