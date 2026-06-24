import { Router } from 'express'
import { isAuthenticated } from '../middlewares/auth.middleware.js'
import * as cartController from '../controllers/cart.controller.js'

const router = Router()

router.use(isAuthenticated) // all cart routes require auth

router.get('/', cartController.getCart)
router.post('/items', cartController.addItem)
router.put('/items/:productId', cartController.updateItem)
router.delete('/items/:productId', cartController.removeItem)
router.delete('/', cartController.clearCart)

router.post('/checkout', cartController.checkout)

export default router
