import { db } from '@src/lib/db.js'
import crypto from 'crypto'
import { reserveStock, fulfillStock, releaseStock } from './inventory.service.js'

export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'PROCESSING' | 'COMPLETED'

export type CreateOrderInput = {
    userId: string
    totalAmount: number
    status?: OrderStatus
    paymentRef?: string
    items: Array<{
        productId: string
        price: number
        quantity: number
    }>
}

/**
 * Creates a new transactional Order securely mapping through the Sales schema.
 * Reserves physical stock for the items.
 */
export async function createOrder(data: CreateOrderInput) {
    const client = await db.connect()
    try {
        await client.query('BEGIN')
        
        const orderId = crypto.randomUUID()
        const orderRes = await client.query(
            `INSERT INTO sales.orders (id, user_id, total_amount, status, payment_ref)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [orderId, data.userId, data.totalAmount, data.status || 'PENDING', data.paymentRef ?? null]
        )
        const order = orderRes.rows[0]
        
        const orderItems = []
        for (const item of data.items) {
            const itemId = crypto.randomUUID()
            
            // 1. Reserve stock
            await reserveStock(item.productId, item.quantity, orderId, client)

            // 2. Insert order item
            const itemRes = await client.query(
                `INSERT INTO sales.order_item (id, order_id, product_id, price, quantity)
                 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
                [itemId, orderId, item.productId, item.price, item.quantity]
            )
            orderItems.push(itemRes.rows[0])
        }
        
        await client.query('COMMIT')
        return { ...order, orderItems }
    } catch (e) {
        await client.query('ROLLBACK')
        throw e
    } finally {
        client.release()
    }
}

/**
 * Checks out the user's cart, creates an order, reserves stock, and clears the cart.
 */
export async function checkoutCart(userId: string) {
    const client = await db.connect()
    try {
        await client.query('BEGIN')
        
        // 1. Get cart
        const cartRes = await client.query(`SELECT id FROM sales.cart WHERE user_id = $1`, [userId])
        if (!cartRes.rows[0]) throw new Error('Cart not found')
        const cartId = cartRes.rows[0].id
        
        // 2. Get items
        const itemsRes = await client.query(`
            SELECT ci.product_id, ci.quantity, p.price 
            FROM sales.cart_item ci 
            JOIN inventory.product p ON ci.product_id = p.id 
            WHERE ci.cart_id = $1
        `, [cartId])
        const items = itemsRes.rows
        if (items.length === 0) throw new Error('Cart is empty')
        
        // 3. Create order
        let totalAmount = 0
        items.forEach(item => {
            totalAmount += Number(item.price) * item.quantity
        })
        
        const orderId = crypto.randomUUID()
        const orderRes = await client.query(
            `INSERT INTO sales.orders (id, user_id, total_amount, status)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [orderId, userId, totalAmount, 'PENDING']
        )
        const order = orderRes.rows[0]
        
        const orderItems = []
        for (const item of items) {
            const itemId = crypto.randomUUID()
            
            await reserveStock(item.product_id, item.quantity, orderId, client)

            const itemRes = await client.query(
                `INSERT INTO sales.order_item (id, order_id, product_id, price, quantity)
                 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
                [itemId, orderId, item.product_id, item.price, item.quantity]
            )
            orderItems.push(itemRes.rows[0])
        }
        
        // 4. Clear cart
        await client.query(`DELETE FROM sales.cart_item WHERE cart_id = $1`, [cartId])
        
        await client.query('COMMIT')
        return { ...order, orderItems }
    } catch (e) {
        await client.query('ROLLBACK')
        throw e
    } finally {
        client.release()
    }
}

/**
 * Retrieves a specific sales pipeline Order by its database ID.
 */
export async function getOrderById(id: string) {
    const orderRes = await db.query(
        `SELECT o.*, row_to_json(u.*) as user 
         FROM sales.orders o 
         LEFT JOIN auth."user" u ON o.user_id = u.id 
         WHERE o.id = $1`, [id])
    if (!orderRes.rows[0]) return null
    
    const itemsRes = await db.query(
        `SELECT oi.*, row_to_json(p.*) as product 
         FROM sales.order_item oi 
         LEFT JOIN inventory.product p ON oi.product_id = p.id 
         WHERE oi.order_id = $1`, [id])
         
    return {
        ...orderRes.rows[0],
        orderItems: itemsRes.rows
    }
}

/**
 * Updates an active Order's state machine execution flag and fulfills/releases stock if necessary.
 */
export async function updateOrderStatus(id: string, status: OrderStatus) {
    const client = await db.connect()
    try {
        await client.query('BEGIN')

        // Get current order and items
        const currentOrderRes = await client.query(`SELECT status FROM sales.orders WHERE id = $1`, [id])
        if (!currentOrderRes.rows[0]) throw new Error('Order not found')
        const currentStatus = currentOrderRes.rows[0].status

        const itemsRes = await client.query(`SELECT product_id, quantity FROM sales.order_item WHERE order_id = $1`, [id])
        const items = itemsRes.rows

        // Prevent invalid transitions or double fulfillment
        if (currentStatus !== status) {
            if ((status === 'PAID' || status === 'COMPLETED') && currentStatus === 'PENDING') {
                for (const item of items) {
                    await fulfillStock(item.product_id, item.quantity, id, client)
                }
            } else if (status === 'CANCELLED' && currentStatus === 'PENDING') {
                for (const item of items) {
                    await releaseStock(item.product_id, item.quantity, id, client)
                }
            }
        }

        const res = await client.query(`UPDATE sales.orders SET status = $1 WHERE id = $2 RETURNING *`, [status, id])
        
        await client.query('COMMIT')
        return res.rows[0]
    } catch (e) {
        await client.query('ROLLBACK')
        throw e
    } finally {
        client.release()
    }
}

/**
 * Permanently purges an Order from the sales schema.
 * Note: Usually we shouldn't physically delete orders, but if we do, we should release stock first if pending.
 */
export async function deleteOrder(id: string) {
    const client = await db.connect()
    try {
        await client.query('BEGIN')

        const currentOrderRes = await client.query(`SELECT status FROM sales.orders WHERE id = $1`, [id])
        if (!currentOrderRes.rows[0]) {
            client.release()
            return null
        }
        const currentStatus = currentOrderRes.rows[0].status

        if (currentStatus === 'PENDING') {
            const itemsRes = await client.query(`SELECT product_id, quantity FROM sales.order_item WHERE order_id = $1`, [id])
            for (const item of itemsRes.rows) {
                await releaseStock(item.product_id, item.quantity, id, client)
            }
        }

        // Delete items first due to FK constraints
        await client.query(`DELETE FROM sales.order_item WHERE order_id = $1`, [id])
        const res = await client.query(`DELETE FROM sales.orders WHERE id = $1 RETURNING *`, [id])
        
        await client.query('COMMIT')
        return res.rows[0]
    } catch (e) {
        await client.query('ROLLBACK')
        throw e
    } finally {
        client.release()
    }
}

// ── Paginated order listing ──────────────────────────────────────────────────

export type OrderQuery = {
    page: number
    limit: number
    search?: string
    status?: string
    dateFrom?: string
    dateTo?: string
    userId?: string
}

/**
 * Returns all orders with customer details and item counts.
 * Supports filtering by customer name, order status, and date range.
 */
export async function getAllOrders(query: OrderQuery) {
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (query.search) {
        conditions.push(`u.name ILIKE $${paramIndex++}`)
        values.push(`%${query.search}%`)
    }
    if (query.status) {
        conditions.push(`o.status = $${paramIndex++}`)
        values.push(query.status)
    }
    if (query.dateFrom) {
        conditions.push(`o.created_at >= $${paramIndex++}`)
        values.push(query.dateFrom)
    }
    if (query.dateTo) {
        conditions.push(`o.created_at <= $${paramIndex++}`)
        values.push(query.dateTo)
    }
    if (query.userId) {
        conditions.push(`o.user_id = $${paramIndex++}`)
        values.push(query.userId)
    }

    const whereClause = conditions.length > 0
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

    // Count total matching rows
    const countQuery = `
        SELECT COUNT(*) as total
        FROM sales.orders o
        LEFT JOIN auth."user" u ON u.id = o.user_id
        ${whereClause}
    `
    const countResult = await db.query(countQuery, values)
    const total = parseInt(countResult.rows[0]?.total || '0', 10)

    // Main data query
    const offset = (query.page - 1) * query.limit
    const dataQuery = `
        SELECT
            o.id,
            o.user_id,
            o.total_amount,
            o.status,
            o.payment_ref,
            o.created_at,
            o.updated_at,
            u.name          AS customer_name,
            u.email         AS customer_email,
            COUNT(oi.id)    AS item_count
        FROM sales.orders o
        LEFT JOIN auth."user"     u  ON u.id  = o.user_id
        LEFT JOIN sales.order_item oi ON oi.order_id = o.id
        ${whereClause}
        GROUP BY o.id, u.name, u.email
        ORDER BY o.created_at DESC
        LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `
    const dataValues = [...values, query.limit, offset]
    const dataResult = await db.query(dataQuery, dataValues)

    return {
        data: dataResult.rows,
        pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
        }
    }
}

