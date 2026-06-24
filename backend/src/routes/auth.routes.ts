import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { signUpSchema, signInSchema, requestPasswordResetSchema, resetPasswordSchema, changeRoleSchema } from '@src/validators/index.js'
import {
    handleSignUp,
    handleSignIn,
    handleSignOut,
    handleGetSession,
    handleRequestPasswordReset,
    handleResetPassword,
    handleSetUserRole,
} from '@src/controllers/auth.controller.js'

/**
 * Auth router — mounted at `/api/auth` by the central router.
 *
 * All write endpoints run through `validateRequest` to reject
 * malformed payloads before they reach the service layer.
 */
const router: import('express').Router = Router()

// ── Registration & Login ──────────────────────────────────────────────────────
router.post('/register',  validateRequest(signUpSchema),  handleSignUp)
router.post('/login',     validateRequest(signInSchema),  handleSignIn)
router.post('/logout',    handleSignOut)

// ── Session ───────────────────────────────────────────────────────────────────
router.get('/session', handleGetSession)

// ── Password Reset ────────────────────────────────────────────────────────────
router.post('/forgot-password', validateRequest(requestPasswordResetSchema), handleRequestPasswordReset)
router.post('/reset-password',  validateRequest(resetPasswordSchema),        handleResetPassword)

// ── Admin ─────────────────────────────────────────────────────────────────────
// TODO: add requireRole('ADMIN') middleware before this goes to production
router.patch('/admin/users/:userId/role', validateRequest(changeRoleSchema), handleSetUserRole)

export default router
