import { Router } from 'express'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'
import { createDepartmentSchema, updateDepartmentSchema } from '@src/validators/index.js'
import {
    handleCreateDepartment,
    handleGetDepartments,
    handleGetDepartmentById,
    handleUpdateDepartment,
    handleDeleteDepartment
} from '@src/controllers/department.controller.js'

const router: import('express').Router = Router()

router.get('/', handleGetDepartments)
router.get('/:id', handleGetDepartmentById)

// Admin/Publisher only routes
router.use(isAuthenticated)
router.use(hasRole(['ADMIN', 'MINISTRY_PUBLISHER']))

router.post('/', validateRequest(createDepartmentSchema), handleCreateDepartment)
router.put('/:id', validateRequest(updateDepartmentSchema), handleUpdateDepartment)
router.delete('/:id', handleDeleteDepartment)

export default router
