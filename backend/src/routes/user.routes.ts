import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'
import { updateUserRoleSchema } from '@src/validators/index.js'
import {
    handleGetMyProfile,
    handleGetUserById,
    handleGetUsersByRole,
    handleUpdateUserRole
} from '@src/controllers/user.controller.js'

const router: import('express').Router = Router()

router.use(isAuthenticated)

// Current user routes
router.get('/me', handleGetMyProfile)

// Admin routes
router.get('/:id', hasRole(['ADMIN']), handleGetUserById)
router.get('/role/:role', hasRole(['ADMIN']), handleGetUsersByRole)
router.patch('/:id/role', hasRole(['ADMIN']), validateRequest(updateUserRoleSchema), handleUpdateUserRole)

export default router
