import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as subscriptionService from '@src/services/subscription.service.js'

export const handleCreateSubscription = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId, planType, endDate } = req.body
        const subscription = await subscriptionService.createSubscription(userId, planType, new Date(endDate))
        sendSuccess(res, subscription, "Subscription created successfully")
    } catch (error) {
        sendError(res, "Failed to create subscription")
    }
}

export const handleGetMySubscriptions = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user.id
        const subscriptions = await subscriptionService.getSubscriptionsByUser(userId)
        sendSuccess(res, subscriptions, "Subscriptions retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve subscriptions")
    }
}

export const handleGetSubscriptionById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const subscription = await subscriptionService.getSubscriptionById(id)
        
        if (!subscription) {
            sendFail(res, null, "Subscription not found", 404)
            return
        }
        
        // Ensure user owns it unless admin
        if (subscription.userId !== res.locals.user.id && !['ADMIN', 'AUDITOR'].includes(res.locals.user.role)) {
            sendFail(res, null, "Unauthorized", 403)
            return
        }
        
        sendSuccess(res, subscription, "Subscription retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve subscription")
    }
}

export const handleUpdateSubscription = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const { status, endDate } = req.body

        const updated = await subscriptionService.updateSubscription(id, status, endDate ? new Date(endDate) : undefined)
        sendSuccess(res, updated, "Subscription updated successfully")
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "Subscription not found", 404)
            return
        }
        sendError(res, "Failed to update subscription")
    }
}

export const handleDeleteSubscription = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const deleted = await subscriptionService.deleteSubscription(id)
        sendSuccess(res, deleted, "Subscription deleted successfully")
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "Subscription not found", 404)
            return
        }
        sendError(res, "Failed to delete subscription")
    }
}
