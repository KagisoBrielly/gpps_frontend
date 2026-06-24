import { Router } from 'express'
import { createFamily, getFamilies, getFamilyById, updateFamily, deleteFamily } from '@src/controllers/family.controller.js'
import { validateRequest } from '@src/middlewares/validateRequest.js'
import { createFamilySchema, updateFamilySchema } from '@src/validators/index.js'
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js'

const router = Router()

// Public or standard user accessible (reading families is useful for store frontend)
router.get('/', getFamilies)
router.get('/:familyId', getFamilyById)

// Admin only routes for managing families
router.post('/', isAuthenticated, hasRole(['admin', 'ADMIN']), validateRequest(createFamilySchema), createFamily)
router.patch('/:familyId', isAuthenticated, hasRole(['admin', 'ADMIN']), validateRequest(updateFamilySchema), updateFamily)
router.delete('/:familyId', isAuthenticated, hasRole(['admin', 'ADMIN']), deleteFamily)

export default router
