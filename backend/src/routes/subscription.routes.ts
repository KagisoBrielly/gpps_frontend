import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'
import { createSubscriptionSchema, updateSubscriptionSchema } from '@src/validators/index.js'
import {
    handleCreateSubscription,
    handleGetMySubscriptions,
    handleGetSubscriptionById,
    handleUpdateSubscription,
    handleDeleteSubscription
} from '@src/controllers/subscription.controller.js'

const router: import('express').Router = Router()

// All subscription routes require authentication
router.use(isAuthenticated)

// User routes
router.get('/me', handleGetMySubscriptions)
router.get('/:id', handleGetSubscriptionById)

// Admin only routes
router.post('/', hasRole(['ADMIN']), validateRequest(createSubscriptionSchema), handleCreateSubscription)
router.put('/:id', hasRole(['ADMIN']), validateRequest(updateSubscriptionSchema), handleUpdateSubscription)
router.delete('/:id', hasRole(['ADMIN']), handleDeleteSubscription)

export default router
