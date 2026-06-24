import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as familyService from '@src/services/family.service.js'

export const createFamily = async (req: Request, res: Response): Promise<void> => {
    try {
        const family = await familyService.createFamily(req.body)
        sendSuccess(res, family, 'Product family created successfully')
    } catch (error) {
        console.error('Error creating family:', error)
        sendError(res, 'Failed to create product family')
    }
}

export const getFamilies = async (req: Request, res: Response): Promise<void> => {
    try {
        const families = await familyService.getFamilies()
        sendSuccess(res, families, 'Product families retrieved successfully')
    } catch (error) {
        console.error('Error getting families:', error)
        sendError(res, 'Failed to retrieve product families')
    }
}

export const getFamilyById = async (req: Request, res: Response): Promise<void> => {
    try {
        const family = await familyService.getFamilyById(req.params.familyId as string)
        if (!family) {
            sendFail(res, null, 'Product family not found', 404)
            return
        }
        sendSuccess(res, family, 'Product family retrieved successfully')
    } catch (error) {
        console.error('Error getting family:', error)
        sendError(res, 'Failed to retrieve product family')
    }
}

export const updateFamily = async (req: Request, res: Response): Promise<void> => {
    try {
        const family = await familyService.updateFamily(req.params.familyId as string, req.body)
        if (!family) {
            sendFail(res, null, 'Product family not found', 404)
            return
        }
        sendSuccess(res, family, 'Product family updated successfully')
    } catch (error) {
        console.error('Error updating family:', error)
        sendError(res, 'Failed to update product family')
    }
}

export const deleteFamily = async (req: Request, res: Response): Promise<void> => {
    try {
        const success = await familyService.deleteFamily(req.params.familyId as string)
        if (!success) {
            sendFail(res, null, 'Product family not found', 404)
            return
        }
        sendSuccess(res, { id: req.params.familyId }, 'Product family deleted successfully')
    } catch (error) {
        console.error('Error deleting family:', error)
        sendError(res, 'Failed to delete product family')
    }
}
