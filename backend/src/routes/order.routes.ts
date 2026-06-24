import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'
import { createOrderSchema, updateOrderStatusSchema } from '@src/validators/index.js'
import {
    handleGetAllOrders,
    handleGetMyOrders,
    handleCreateOrder,
    handleGetOrderById,
    handleUpdateOrderStatus
} from '@src/controllers/order.controller.js'

const router: import('express').Router = Router()

router.use(isAuthenticated)

// Admin/Librarian: list all orders (must be before /:id)
router.get('/', hasRole(['ADMIN', 'LIBRARIAN']), handleGetAllOrders)

// User routes
router.get('/me', handleGetMyOrders)
router.post('/', validateRequest(createOrderSchema), handleCreateOrder)
router.get('/:id', handleGetOrderById)

// Admin route
router.put('/:id/status', hasRole(['ADMIN']), validateRequest(updateOrderStatusSchema), handleUpdateOrderStatus)

export default router
