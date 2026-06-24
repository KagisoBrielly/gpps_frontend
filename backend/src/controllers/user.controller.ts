import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as userService from '@src/services/user.service.js'

export const handleGetMyProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = res.locals.user.id
        const user = await userService.getUserById(userId)
        if (!user) {
            sendFail(res, null, "User not found", 404)
            return
        }
        sendSuccess(res, user, "Profile retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve profile")
    }
}

export const handleGetUserById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const user = await userService.getUserById(id)
        if (!user) {
            sendFail(res, null, "User not found", 404)
            return
        }
        sendSuccess(res, user, "User retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve user")
    }
}

export const handleGetUsersByRole = async (req: Request, res: Response): Promise<void> => {
    try {
        const role = req.params.role as 'CUSTOMER' | 'ADMIN' | 'LIBRARIAN'
        const users = await userService.getUsersByRole(role)
        sendSuccess(res, users, "Users retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve users")
    }
}

export const handleUpdateUserRole = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const { role } = req.body

        const updated = await userService.updateUserRole(id, role)
        sendSuccess(res, updated, "User role updated successfully")
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "User not found", 404)
            return
        }
        sendError(res, "Failed to update user role")
    }
}
