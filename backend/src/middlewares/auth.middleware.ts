import { type Request, type Response, type NextFunction } from 'express'
import { getSession } from '@src/services/auth.service.js'
import { sendFail } from '@src/utils/response.js'

function toWebHeaders(req: Request): Headers {
    const headers = new Headers()
    for (const [key, value] of Object.entries(req.headers)) {
        if (value) {
            headers.set(key, Array.isArray(value) ? value.join(', ') : value)
        }
    }
    return headers
}

/**
 * Middleware to protect routes that require a logged-in user.
 * Attaches the session and user to `res.locals`.
 */
export const isAuthenticated = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const session = await getSession(toWebHeaders(req))
        if (!session) {
            sendFail(res, null, 'Authentication required', 401)
            return
        }
        res.locals.session = session.session
        res.locals.user = session.user
        return next()
    } catch (error) {
        sendFail(res, null, 'Authentication failed', 401)
        return
    }
}

/**
 * Middleware to protect routes that require specific roles.
 * MUST be used after `isAuthenticated`.
 */
export const hasRole = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const user = res.locals.user
        if (!user || !allowedRoles.includes(user.role)) {
            sendFail(res, null, 'Insufficient permissions', 403)
            return
        }
        return next()
    }
}
