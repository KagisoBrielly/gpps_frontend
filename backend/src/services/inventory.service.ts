import { db } from '../lib/db.js'
import crypto from 'crypto'

/**
 * Checks if a product requires physical stock management.
 */
async function requiresPhysicalStock(productId: string, client = db): Promise<boolean> {
    const result = await client.query('SELECT product_type FROM inventory.product WHERE id = $1', [productId])
    if (!result.rows[0]) throw new Error('Product not found')
    // Digital and subscription products do not require physical stock tracking
    return result.rows[0].product_type === 'PHYSICAL'
}

/**
 * Adds physical stock to a product. 
 * Only applicable for physical products.
 */
export async function addStock(productId: string, quantity: number, referenceId?: string, client: any = db) {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0')
    const hasPhysicalStock = await requiresPhysicalStock(productId, client)
    if (!hasPhysicalStock) throw new Error('Cannot add stock to non-physical products')

    // Increment available stock
    const levelResult = await client.query(`
        UPDATE inventory.inventory_level 
        SET available_stock = available_stock + $1 
        WHERE product_id = $2 
        RETURNING *
    `, [quantity, productId])

    // Log the transaction
    const transactionId = crypto.randomUUID()
    await client.query(`
        INSERT INTO inventory.inventory_transaction 
        (id, product_id, quantity_change, transaction_type, reference_id) 
        VALUES ($1, $2, $3, $4, $5)
    `, [transactionId, productId, quantity, 'RESTOCK', referenceId || null])

    return levelResult.rows[0]
}

/**
 * Reserves stock for an order during checkout.
 * Moves stock from available to reserved. 
 * Skips tracking for digital products.
 */
export async function reserveStock(productId: string, quantity: number, referenceId?: string, client: any = db) {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0')
    const hasPhysicalStock = await requiresPhysicalStock(productId, client)
    if (!hasPhysicalStock) return null // Digital products implicitly have infinite stock

    // Attempt to reserve stock if enough is available
    const levelResult = await client.query(`
        UPDATE inventory.inventory_level 
        SET available_stock = available_stock - $1, 
            reserved_stock = reserved_stock + $1 
        WHERE product_id = $2 AND available_stock >= $1
        RETURNING *
    `, [quantity, productId])

    if (levelResult.rows.length === 0) {
        throw new Error('Insufficient stock available to reserve')
    }

    const transactionId = crypto.randomUUID()
    await client.query(`
        INSERT INTO inventory.inventory_transaction 
        (id, product_id, quantity_change, transaction_type, reference_id) 
        VALUES ($1, $2, $3, $4, $5)
    `, [transactionId, productId, -quantity, 'RESERVE', referenceId || null])

    return levelResult.rows[0]
}

/**
 * Fulfills reserved stock when an order is completed/paid.
 * Permanently deducts from reserved stock.
 */
export async function fulfillStock(productId: string, quantity: number, referenceId?: string, client: any = db) {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0')
    const hasPhysicalStock = await requiresPhysicalStock(productId, client)
    if (!hasPhysicalStock) return null

    const levelResult = await client.query(`
        UPDATE inventory.inventory_level 
        SET reserved_stock = reserved_stock - $1 
        WHERE product_id = $2 AND reserved_stock >= $1
        RETURNING *
    `, [quantity, productId])

    if (levelResult.rows.length === 0) {
        throw new Error('Insufficient reserved stock to fulfill')
    }

    const transactionId = crypto.randomUUID()
    await client.query(`
        INSERT INTO inventory.inventory_transaction 
        (id, product_id, quantity_change, transaction_type, reference_id) 
        VALUES ($1, $2, $3, $4, $5)
    `, [transactionId, productId, -quantity, 'FULFILL', referenceId || null])

    return levelResult.rows[0]
}

/**
 * Releases reserved stock back to available if an order is cancelled.
 */
export async function releaseStock(productId: string, quantity: number, referenceId?: string, client: any = db) {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0')
    const hasPhysicalStock = await requiresPhysicalStock(productId, client)
    if (!hasPhysicalStock) return null

    const levelResult = await client.query(`
        UPDATE inventory.inventory_level 
        SET reserved_stock = reserved_stock - $1, 
            available_stock = available_stock + $1 
        WHERE product_id = $2 AND reserved_stock >= $1
        RETURNING *
    `, [quantity, productId])

    if (levelResult.rows.length === 0) {
        throw new Error('Insufficient reserved stock to release')
    }

    const transactionId = crypto.randomUUID()
    await client.query(`
        INSERT INTO inventory.inventory_transaction 
        (id, product_id, quantity_change, transaction_type, reference_id) 
        VALUES ($1, $2, $3, $4, $5)
    `, [transactionId, productId, quantity, 'RELEASE', referenceId || null])

    return levelResult.rows[0]
}

/**
 * Retrieves the current inventory level for a product.
 */
export async function getInventoryLevel(productId: string, client: any = db) {
    const result = await client.query(`SELECT * FROM inventory.inventory_level WHERE product_id = $1`, [productId])
    return result.rows[0] || null
}

// ── Paginated inventory listing ──────────────────────────────────────────────

export type InventoryQuery = {
    page: number
    limit: number
    search?: string
    category?: string
    family?: string
    dateFrom?: string
    dateTo?: string
    publishFrom?: string
    publishTo?: string
}

/**
 * Returns all products joined with their inventory levels, categories,
 * departments, and product families. Supports dynamic filtering and pagination.
 *
 * The controller builds an `InventoryQuery` from sanitized `req.query` params
 * and this function converts it into parameterized SQL WHERE clauses.
 */
export async function getAllInventoryLevels(query: InventoryQuery) {
    const conditions: string[] = []
    const values: any[] = []
    let paramIndex = 1

    // Dynamic WHERE clause builder
    if (query.search) {
        conditions.push(`p.title ILIKE $${paramIndex++}`)
        values.push(`%${query.search}%`)
    }
    if (query.category) {
        conditions.push(`p.category_id = $${paramIndex++}`)
        values.push(query.category)
    }
    if (query.family) {
        conditions.push(`p.family_id = $${paramIndex++}`)
        values.push(query.family)
    }
    if (query.dateFrom) {
        conditions.push(`p.created_at >= $${paramIndex++}`)
        values.push(query.dateFrom)
    }
    if (query.dateTo) {
        conditions.push(`p.created_at <= $${paramIndex++}`)
        values.push(query.dateTo)
    }
    if (query.publishFrom) {
        conditions.push(`p.publication_date >= $${paramIndex++}`)
        values.push(query.publishFrom)
    }
    if (query.publishTo) {
        conditions.push(`p.publication_date <= $${paramIndex++}`)
        values.push(query.publishTo)
    }

    const whereClause = conditions.length > 0
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

    // Count total matching rows for pagination metadata
    const countQuery = `
        SELECT COUNT(*) as total
        FROM inventory.product p
        LEFT JOIN inventory.inventory_level il ON il.product_id = p.id
        ${whereClause}
    `
    const countResult = await db.query(countQuery, values)
    const total = parseInt(countResult.rows[0]?.total || '0', 10)

    // Main data query with joins and pagination
    const offset = (query.page - 1) * query.limit
    const dataQuery = `
        SELECT
            p.id,
            p.title,
            p.isbn,
            p.description,
            p.price,
            p.product_type,
            p.format,
            p.publication_date,
            p.is_active,
            p.created_at,
            d.name   AS department_name,
            c.name   AS category_name,
            pf.name  AS family_name,
            COALESCE(il.available_stock, 0) AS available_stock,
            COALESCE(il.reserved_stock, 0)  AS reserved_stock
        FROM inventory.product p
        LEFT JOIN inventory.inventory_level  il ON il.product_id  = p.id
        LEFT JOIN inventory.department       d  ON d.id           = p.department_id
        LEFT JOIN inventory.category         c  ON c.id           = p.category_id
        LEFT JOIN inventory.product_family   pf ON pf.id          = p.family_id
        ${whereClause}
        ORDER BY p.created_at DESC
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
