import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as downloadAccessService from '@src/services/downloadAccess.service.js'
import { getPresignedDownloadUrl } from '@src/services/s3.service.js'

export const handleCreateDownloadAccess = async (req: Request, res: Response): Promise<void> => {
    try {
        // Normally triggered securely after successful payment, but we allow admins to create manually
        const { productId, maxDownloads, expiresInDays } = req.body
        const userId = req.body.userId || res.locals.user.id
        
        const access = await downloadAccessService.createDownloadAccess(userId, productId, maxDownloads, expiresInDays)
        sendSuccess(res, access, "Download access granted successfully")
    } catch (error) {
        sendError(res, "Failed to create download access")
    }
}

export const handleGetMyDownloadAccess = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user.id
        const accesses = await downloadAccessService.getDownloadAccessByUser(userId)
        sendSuccess(res, accesses, "Download access list retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve download accesses")
    }
}

export const handleExecuteDownload = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const access = await downloadAccessService.getDownloadAccessById(id)
        
        if (!access) {
            sendFail(res, null, "Download access not found", 404)
            return
        }

        // Validate permissions
        if (access.userId !== res.locals.user.id) {
            sendFail(res, null, "Unauthorized", 403)
            return
        }

        // Validate limits
        if (access.downloadCount >= access.maxDownloads) {
            sendFail(res, null, "Maximum download limit reached", 403)
            return
        }
        
        if (new Date() > access.expiresAt) {
            sendFail(res, null, "Download access has expired", 403)
            return
        }

        // Generate S3 URL
        if (!access.product.fileKey) {
            sendFail(res, null, "Product file is missing", 404)
            return
        }

        const downloadUrl = await getPresignedDownloadUrl(access.product.fileKey, 3600)
        
        // Increment count
        await downloadAccessService.incrementDownloadCount(id)
        
        sendSuccess(res, { downloadUrl }, "Download URL generated successfully")
    } catch (error) {
        sendError(res, "Failed to execute download")
    }
}
