import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'
import { getAuditLogsSchema } from '@src/validators/index.js'
import {
    handleGetMyLogs,
    handleGetUserLogs,
    handleGetLogById
} from '@src/controllers/auditLog.controller.js'

const router: import('express').Router = Router()

router.use(isAuthenticated)

// User routes
router.get('/me', handleGetMyLogs)
router.get('/:id', handleGetLogById)

// Admin/Auditor route
router.get('/user/:userId', hasRole(['ADMIN', 'AUDITOR']), validateRequest(getAuditLogsSchema), handleGetUserLogs)

export default router
