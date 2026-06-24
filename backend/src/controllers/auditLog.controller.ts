import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as auditLogService from '@src/services/auditLog.service.js'

export const handleGetMyLogs = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user.id
        const logs = await auditLogService.getLogsByUser(userId)
        sendSuccess(res, logs, "Audit logs retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve audit logs")
    }
}

export const handleGetUserLogs = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.params.userId as string
        const logs = await auditLogService.getLogsByUser(userId)
        sendSuccess(res, logs, "Audit logs retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve audit logs")
    }
}

export const handleGetLogById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const log = await auditLogService.getLogById(id)
        
        if (!log) {
            sendFail(res, null, "Audit log not found", 404)
            return
        }

        if (log.userId !== res.locals.user.id && !['ADMIN', 'AUDITOR'].includes(res.locals.user.role)) {
            sendFail(res, null, "Unauthorized", 403)
            return
        }
        
        sendSuccess(res, log, "Audit log retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve audit log")
    }
}
