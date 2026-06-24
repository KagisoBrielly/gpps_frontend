import { auth } from '@src/lib/auth.js'
import { isAPIError } from 'better-auth/api'
import { db } from '@src/lib/db.js'

export type Role = 'CUSTOMER' | 'ADMIN' | 'LIBRARIAN' | 'MINISTRY_PUBLISHER' | 'AUDITOR';

/**
 * @module auth.service
 *
 * All authentication operations MUST go through `auth.api.*` — never through
 * raw SQL queries — so that Better Auth can:
 *   • Hash and verify passwords correctly
 *   • Issue and invalidate session tokens
 *   • Capture IP address and user-agent for the `session` record
 *   • Fire any registered lifecycle hooks (e.g. `onUserCreated`)
 *
 * Error handling uses `isAPIError` (from `better-auth/api`) to distinguish
 * structured Better Auth errors (wrong password, email taken, etc.) from
 * unexpected runtime failures, so controllers can map them to the correct
 * HTTP status code via the standard `sendFail` / `sendError` helpers.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type SignUpInput = {
    firstName: string
    lastName: string
    email: string
    password: string
    idNumber: string
    idExpiry: string
    userType: 'CITIZEN' | 'NON_CITIZEN'
    idType: 'NATIONAL_ID' | 'PASSPORT' | 'RESIDENCE_PERMIT'
    countryOfOrigin?: string
}

// ─── Sign-in ──────────────────────────────────────────────────────────────────

export type SignInInput = {
    email: string
    password: string
    /** Raw `Headers` from the incoming Express request — used by Better Auth to
     *  record the user's IP address and user-agent on the new session row. */
    requestHeaders: Headers
}

// ─── Sign-up ──────────────────────────────────────────────────────────────────

/**
 * Registers a new user via Better Auth's email/password flow.
 *
 * Uses `returnHeaders: true` so the session cookie set by Better Auth is
 * accessible and can be forwarded to the HTTP response by the controller.
 *
 * @param data - Validated sign-up payload.
 * @returns An object containing the new user data and the response headers
 *          (which include the `Set-Cookie` header for the session token).
 * @throws {APIError} If the email is already registered.
 */
export async function signUp(data: SignUpInput) {
    try {
        const { headers, response } = await auth.api.signUpEmail({
            returnHeaders: true,
            body: {
                name: `${data.firstName} ${data.lastName}`,
                email: data.email,
                password: data.password,
                idNumber: data.idNumber,
                idExpiry: data.idExpiry,
                userType: data.userType,
                idType: data.idType,
                countryOfOrigin: data.countryOfOrigin,
                firstName: data.firstName,
                lastName: data.lastName,
            },
        })
        return { user: response, headers }
    } catch (error) {
        if (isAPIError(error)) {
            // Re-throw with a clean message the controller can surface to the client
            throw new Error(error.message)
        }
        throw error
    }
}

// ─── Sign-in ──────────────────────────────────────────────────────────────────

/**
 * Authenticates an existing user via email and password.
 *
 * Passing the original request's headers through to Better Auth allows it to
 * capture the user's IP address and user-agent, which are stored on the
 * `session` record for audit purposes.
 *
 * Uses `returnHeaders: true` so the controller can forward the session cookie
 * back to the browser.
 *
 * @param data - Validated sign-in payload plus the raw request headers.
 * @returns An object containing the session/user data and the response headers.
 * @throws {APIError} If credentials are invalid.
 */
export async function signIn(data: SignInInput) {
    try {
        const { headers, response } = await auth.api.signInEmail({
            returnHeaders: true,
            body: {
                email: data.email,
                password: data.password,
            },
            headers: data.requestHeaders,
        })
        return { session: response, headers }
    } catch (error) {
        if (isAPIError(error)) {
            throw new Error(error.message)
        }
        throw error
    }
}

// ─── Sign-out ─────────────────────────────────────────────────────────────────

/**
 * Invalidates the current session token.
 *
 * The session cookie must be present in the forwarded request headers so
 * Better Auth can identify which session to revoke.
 *
 * @param requestHeaders - Raw headers from the incoming Express request.
 * @throws {APIError} If no active session is found.
 */
export async function signOut(requestHeaders: Headers) {
    try {
        await auth.api.signOut({ headers: requestHeaders })
    } catch (error) {
        if (isAPIError(error)) {
            throw new Error(error.message)
        }
        throw error
    }
}

// ─── Get session ──────────────────────────────────────────────────────────────

/**
 * Retrieves the currently authenticated session from the cookie in the request.
 *
 * Returns `null` if the request is unauthenticated rather than throwing, so
 * controllers can cleanly distinguish "not logged in" from actual errors.
 *
 * @param requestHeaders - Raw headers from the incoming Express request.
 * @returns The session object (including the nested user) or `null`.
 */
export async function getSession(requestHeaders: Headers) {
    try {
        return await auth.api.getSession({ headers: requestHeaders })
    } catch (error) {
        if (isAPIError(error)) {
            return null
        }
        throw error
    }
}

// ─── Password reset ───────────────────────────────────────────────────────────

/**
 * Initiates "forgot password" flow by sending a reset link to the given email.
 *
 * Better Auth handles the token generation and email delivery internally.
 *
 * @param email       - The account email to send the reset link to.
 * @param redirectTo  - The frontend URL Better Auth appends the token to
 *                      (e.g. `https://yourapp.com/reset-password`).
 */
export async function requestPasswordReset(email: string, redirectTo: string) {
    try {
        await auth.api.requestPasswordReset({ body: { email, redirectTo } })
    } catch (error) {
        if (isAPIError(error)) {
            throw new Error(error.message)
        }
        throw error
    }
}

/**
 * Completes the password reset flow using the token from the emailed link.
 *
 * @param newPassword - The new plain-text password (Better Auth will hash it).
 * @param token       - The one-time reset token from the email link query param.
 */
export async function resetPassword(newPassword: string, token: string) {
    try {
        await auth.api.resetPassword({ body: { newPassword, token } })
    } catch (error) {
        if (isAPIError(error)) {
            throw new Error(error.message)
        }
        throw error
    }
}

// ─── Admin: role management ────────────────────────────────────────────────────

/**
 * Updates a user's application role.
 *
 * This is NOT a Better Auth API operation — role assignment is an
 * application-level concern stored as a custom field. Access to the
 * controller that calls this function MUST be guarded by an admin-only
 * middleware before it is ever reached.
 *
 * @param userId - The target user's ID.
 * @param role   - The new database `Role` enum value to assign.
 * @returns The updated user record.
 */
export async function setUserRole(userId: string, role: Role) {
    const result = await db.query(`UPDATE auth."user" SET role = $1 WHERE id = $2 RETURNING *`, [role, userId])
    return result.rows[0]
}
