import { Router, type Request, type Response } from 'express'
import authRouter    from './auth.routes.js'
import productRouter from './product.routes.js'
import categoryRouter from './category.routes.js'
import departmentRouter from './department.routes.js'
import subscriptionRouter from './subscription.routes.js'
import downloadAccessRouter from './downloadAccess.routes.js'
import orderRouter from './order.routes.js'
import userRouter from './user.routes.js'
import auditLogRouter from './auditLog.routes.js'
import fileRouter from './file.routes.js'
import inventoryRouter from './inventory.routes.js'
import familyRouter from './family.routes.js'
import cartRouter from './cart.routes.js'
import { CustomApiResponse } from '@src/utils/response.js'

/**
 * Central API router — mounted at `/api` by the Express app.
 */
const router: import('express').Router = Router()

router.use('/auth',     authRouter)
router.use('/products', productRouter)
router.use('/categories', categoryRouter)
router.use('/departments', departmentRouter)
router.use('/subscriptions', subscriptionRouter)
router.use('/downloads', downloadAccessRouter)
router.use('/orders', orderRouter)
router.use('/users', userRouter)
router.use('/audit-logs', auditLogRouter)
router.use('/files', fileRouter)
router.use('/inventory', inventoryRouter)
router.use('/families', familyRouter)
router.use('/cart', cartRouter)

// ── Health check ─────────────────────────────────────────────────────────────────
router.get('/health', (_req: Request, res: Response) => {
    CustomApiResponse.success(res, { uptime: process.uptime() }, 'API is healthy')
})

// ── API 404 catch-all ───────────────────────────────────────────────────────────
router.use((_req: Request, res: Response) => {
    CustomApiResponse.fail(res, null, 'Route not found', 404)
})

export default router
