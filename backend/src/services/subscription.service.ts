import { db } from '@src/lib/db.js'
import crypto from 'crypto'

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'PENDING_RENEWAL'

export async function createSubscription(userId: string, planType: string, endDate: Date) {
    const id = crypto.randomUUID()
    const result = await db.query(
        `INSERT INTO sales."Subscription" (id, "userId", "planType", "endDate")
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [id, userId, planType, endDate]
    )
    return result.rows[0] || null
}

export async function getSubscriptionsByUser(userId: string) {
    const result = await db.query(
        `SELECT * FROM sales."Subscription" WHERE "userId" = $1 ORDER BY "startDate" DESC`,
        [userId]
    )
    return result.rows
}

export async function getSubscriptionById(id: string) {
    const result = await db.query(
        `SELECT s.*, row_to_json(u.*) as user 
         FROM sales."Subscription" s 
         LEFT JOIN auth.users u ON s."userId" = u.id 
         WHERE s.id = $1`,
        [id]
    )
    return result.rows[0] || null
}

export async function updateSubscription(id: string, status?: SubscriptionStatus, endDate?: Date) {
    const updates = []
    const values = []
    let query = `UPDATE sales."Subscription" SET `

    if (status) {
        values.push(status)
        updates.push(`status = $${values.length}`)
    }
    if (endDate) {
        values.push(endDate)
        updates.push(`"endDate" = $${values.length}`)
    }

    if (updates.length === 0) return getSubscriptionById(id)

    query += updates.join(', ')
    values.push(id)
    query += ` WHERE id = $${values.length} RETURNING *`

    const result = await db.query(query, values)
    return result.rows[0] || null
}

export async function deleteSubscription(id: string) {
    const result = await db.query(`DELETE FROM sales."Subscription" WHERE id = $1 RETURNING *`, [id])
    return result.rows[0] || null
}
