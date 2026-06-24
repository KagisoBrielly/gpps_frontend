import { type Request, type Response } from 'express'
import { signUp, signIn, signOut, getSession, requestPasswordReset, resetPassword, setUserRole, type Role } from '@src/services/auth.service.js'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'

/**
 * Converts an Express `IncomingHttpHeaders` object into a standard WHATWG
 * `Headers` instance, which is what Better Auth's server-side API expects.
 *
 * @param req - The raw Express Request object.
 * @returns A WHATWG `Headers` instance populated from the request.
 */
function toWebHeaders(req: Request): Headers {
    const headers = new Headers()
    for (const [key, value] of Object.entries(req.headers)) {
        if (value) {
            headers.set(key, Array.isArray(value) ? value.join(', ') : value)
        }
    }
    return headers
}

// ─── Sign-up ──────────────────────────────────────────────────────────────────

/**
 * POST /auth/sign-up
 *
 * Registers a new account. The `validateRequest(signUpSchema)`
 * middleware must run before this controller to ensure the body is valid.
 */
export async function handleSignUp(req: Request, res: Response) {
    try {
        // Construct the 'name' field required by Better Auth's core schema
        req.body.name = `${req.body.firstName} ${req.body.lastName}`;

        const { user, headers } = await signUp(req.body)

        // Forward the Set-Cookie session header from Better Auth to the browser
        headers.forEach((value, key) => {
            res.setHeader(key, value)
        })

        return sendSuccess(res, user, 'Account created successfully')
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Registration failed'
        return sendFail(res, null, message)
    }
}

// ─── Sign-in ──────────────────────────────────────────────────────────────────

/**
 * POST /auth/sign-in
 *
 * Authenticates a user and issues a session cookie.
 * The `validateRequest(signInSchema)` middleware must run before this controller.
 */
export async function handleSignIn(req: Request, res: Response) {
    try {
        const { session, headers } = await signIn({
            email: req.body.email,
            password: req.body.password,
            requestHeaders: toWebHeaders(req),  // Passes IP + user-agent to Better Auth
        })

        // Forward the session cookie back to the browser
        headers.forEach((value, key) => {
            res.setHeader(key, value)
        })

        return sendSuccess(res, session, 'Sign-in successful')
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Sign-in failed'
        return sendFail(res, null, message)
    }
}

// ─── Sign-out ─────────────────────────────────────────────────────────────────

/**
 * POST /auth/sign-out
 *
 * Invalidates the current session. The browser's session cookie is read from
 * the forwarded request headers.
 */
export async function handleSignOut(req: Request, res: Response) {
    try {
        await signOut(toWebHeaders(req))
        return sendSuccess(res, null, 'Session terminated successfully')
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Sign-out failed'
        return sendError(res, message)
    }
}

// ─── Get current session ──────────────────────────────────────────────────────

/**
 * GET /auth/session
 *
 * Returns the currently authenticated user+session derived from the cookie.
 * Returns a 401-style fail response if the request is unauthenticated.
 */
export async function handleGetSession(req: Request, res: Response) {
    try {
        const session = await getSession(toWebHeaders(req))
        if (!session) {
            return sendFail(res, null, 'No active session found')
        }
        return sendSuccess(res, session)
    } catch (error) {
        return sendError(res, 'Failed to retrieve session')
    }
}

// ─── Password reset ───────────────────────────────────────────────────────────

/**
 * POST /auth/forgot-password
 *
 * Triggers the "forgot password" email. The `validateRequest(requestPasswordResetSchema)`
 * middleware must run before this controller.
 */
export async function handleRequestPasswordReset(req: Request, res: Response) {
    try {
        await requestPasswordReset(req.body.email, req.body.redirectTo)
        // Always return success — avoids leaking whether an email exists
        return sendSuccess(res, null, 'If that email is registered, a reset link has been sent')
    } catch (error) {
        return sendError(res, 'Failed to process password reset request')
    }
}

/**
 * POST /auth/reset-password
 *
 * Completes the password reset using the one-time token from the email link.
 * The `validateRequest(resetPasswordSchema)` middleware must run before this.
 */
export async function handleResetPassword(req: Request, res: Response) {
    try {
        await resetPassword(req.body.newPassword, req.body.token)
        return sendSuccess(res, null, 'Password reset successfully')
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Password reset failed'
        return sendFail(res, null, message)
    }
}

// ─── Admin: role management ───────────────────────────────────────────────────

/**
 * PATCH /admin/users/:userId/role
 *
 * Elevates or demotes a user's role. Must be protected by an admin-only
 * middleware — this controller itself performs no authorization check.
 */
export async function handleSetUserRole(req: Request, res: Response) {
    try {
        const { userId } = req.params as { userId: string }
        const { role } = req.body as { role: Role }
        const updated = await setUserRole(userId, role)
        return sendSuccess(res, updated, `User role updated to ${role}`)
    } catch (error) {
        return sendError(res, 'Failed to update user role')
    }
}
