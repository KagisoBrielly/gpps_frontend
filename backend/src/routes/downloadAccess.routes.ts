import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'
import { createDownloadAccessSchema } from '@src/validators/index.js'
import {
    handleCreateDownloadAccess,
    handleGetMyDownloadAccess,
    handleExecuteDownload
} from '@src/controllers/downloadAccess.controller.js'

const router: import('express').Router = Router()

router.use(isAuthenticated)

// User routes
router.get('/me', handleGetMyDownloadAccess)
router.post('/:id/download', handleExecuteDownload)

// Admin route (e.g. customer support granting manual access)
router.post('/', hasRole(['ADMIN']), validateRequest(createDownloadAccessSchema), handleCreateDownloadAccess)

export default router
