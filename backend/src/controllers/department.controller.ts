import type { Request, Response } from 'express'
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js'
import * as departmentService from '@src/services/department.service.js'

export const handleCreateDepartment = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, code } = req.body
        const department = await departmentService.createDepartment(name, code)
        sendSuccess(res, department, "Department created successfully")
    } catch (error: any) {
        if (error.code === 'P2002') {
            sendFail(res, null, "Department with this name or code already exists", 400)
            return
        }
        sendError(res, "Failed to create department")
    }
}

export const handleGetDepartments = async (req: Request, res: Response): Promise<void> => {
    try {
        const departments = await departmentService.getDepartments()
        sendSuccess(res, departments, "Departments retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve departments")
    }
}

export const handleGetDepartmentById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const department = await departmentService.getDepartmentById(id)
        
        if (!department) {
            sendFail(res, null, "Department not found", 404)
            return
        }
        
        sendSuccess(res, department, "Department retrieved successfully")
    } catch (error) {
        sendError(res, "Failed to retrieve department")
    }
}

export const handleUpdateDepartment = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const { name, code } = req.body

        const updated = await departmentService.updateDepartment(id, name, code)
        sendSuccess(res, updated, "Department updated successfully")
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "Department not found", 404)
            return
        }
        sendError(res, "Failed to update department")
    }
}

export const handleDeleteDepartment = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string
        const deleted = await departmentService.deleteDepartment(id)
        sendSuccess(res, deleted, "Department deleted successfully")
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "Department not found", 404)
            return
        }
        sendError(res, "Failed to delete department")
    }
}
