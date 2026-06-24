import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as orderService from '@src/services/order.service.js'
import type { OrderQuery } from '@src/services/order.service.js'

/**
 * GET /api/orders
 * Lists all orders with pagination and filtering.
 * Restricted to ADMIN/LIBRARIAN via route middleware.
 */
export const handleGetAllOrders = async (req: Request, res: Response): Promise<void> => {
    try {
        const query: OrderQuery = {
            page: Math.max(1, parseInt(req.query.page as string) || 1),
            limit: Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10)),
            search: (req.query.search as string)?.trim() || undefined,
            status: (req.query.status as string)?.trim().toUpperCase() || undefined,
            dateFrom: (req.query.dateFrom as string)?.trim() || undefined,
            dateTo: (req.query.dateTo as string)?.trim() || undefined,
        }

        const result = await orderService.getAllOrders(query)
        sendSuccess(res, result, "Orders retrieved successfully")
    } catch (error) {
        console.error("Error getting orders:", error)
        sendError(res, "Failed to retrieve orders")
    }
}

export const handleGetMyOrders = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user.id
        const query: OrderQuery = {
            page: Math.max(1, parseInt(req.query.page as string) || 1),
            limit: Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10)),
            userId: userId
        }

        const result = await orderService.getAllOrders(query)
        sendSuccess(res, result, "Orders retrieved successfully")
    } catch (error) {
        console.error("Error getting user orders:", error)
        sendError(res, "Failed to retrieve your orders")
    }
}

export const handleCreateOrder = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user.id
        const orderData = { ...req.body, userId }
        const order = await orderService.createOrder(orderData)
        sendSuccess(res, order, "Order created successfully")
    } catch (error) {
        sendError(res, "Failed to create order")
    }
}

export const handleGetOrderById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const order = await orderService.getOrderById(id)
        
        if (!order) {
            sendFail(res, null, "Order not found", 404)
            return
        }

        if (order.userId !== res.locals.user.id && !['ADMIN', 'AUDITOR'].includes(res.locals.user.role)) {
            sendFail(res, null, "Unauthorized", 403)
            return
        }
        
        sendSuccess(res, order, "Order retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve order")
    }
}

export const handleUpdateOrderStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const { status } = req.body

        const updated = await orderService.updateOrderStatus(id, status)
        sendSuccess(res, updated, "Order status updated successfully")
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "Order not found", 404)
            return
        }
        sendError(res, "Failed to update order status")
    }
}
