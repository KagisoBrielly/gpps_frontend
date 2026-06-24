import type { Request, Response } from 'express'
import * as cartService from '../services/cart.service.js'
import { sendSuccess, sendError, sendFail, CustomApiResponse } from '../utils/response.js'
import { checkoutCart } from '../services/order.service.js'

export const getCart = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user?.id
        if (!userId) return sendFail(res, null, 'Unauthorized', 401)
        
        const cart = await cartService.getCart(userId)
        return sendSuccess(res, cart)
    } catch (error) {
        console.error(error)
        return sendError(res, 'Failed to fetch cart')
    }
}

export const addItem = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user?.id
        if (!userId) return sendFail(res, null, 'Unauthorized', 401)
        
        const { productId, quantity } = req.body
        if (!productId || typeof quantity !== 'number') {
            return sendFail(res, null, 'Invalid product or quantity')
        }
        
        const cart = await cartService.addCartItem(userId, productId, quantity)
        return sendSuccess(res, cart, 'Item added to cart')
    } catch (error) {
        console.error(error)
        return sendError(res, 'Failed to add item to cart')
    }
}

export const updateItem = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user?.id
        if (!userId) return sendFail(res, null, 'Unauthorized', 401)
        
        const { productId } = req.params
        const { quantity } = req.body
        if (!productId || typeof quantity !== 'number') {
            return sendFail(res, null, 'Invalid product or quantity')
        }
        
        const cart = await cartService.updateCartItemQuantity(userId, productId, quantity)
        return sendSuccess(res, cart, 'Cart updated')
    } catch (error) {
        console.error(error)
        return sendError(res, 'Failed to update cart item')
    }
}

export const removeItem = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user?.id
        if (!userId) return sendFail(res, null, 'Unauthorized', 401)
        
        const { productId } = req.params
        if (!productId) return sendFail(res, null, 'Invalid product id')

        const cart = await cartService.removeCartItem(userId, productId)
        return sendSuccess(res, cart, 'Item removed from cart')
    } catch (error) {
        console.error(error)
        return sendError(res, 'Failed to remove item from cart')
    }
}

export const clearCart = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user?.id
        if (!userId) return sendFail(res, null, 'Unauthorized', 401)
        
        const cart = await cartService.clearCart(userId)
        return sendSuccess(res, cart, 'Cart cleared')
    } catch (error) {
        console.error(error)
        return sendError(res, 'Failed to clear cart')
    }
}

export const checkout = async (req: Request, res: Response) => {
    try {
        const userId = res.locals.user?.id
        if (!userId) return sendFail(res, null, 'Unauthorized', 401)
        
        const order = await checkoutCart(userId)
        return CustomApiResponse.success(res, order, 'Checkout successful', 201)
    } catch (error: any) {
        console.error(error)
        return sendError(res, error.message || 'Failed to checkout')
    }
}
