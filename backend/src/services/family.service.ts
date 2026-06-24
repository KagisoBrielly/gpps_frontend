import { db } from '@src/lib/db.js'

export type CreateFamilyInput = {
    name: string
    description?: string
    isSubscriptionAvailable: boolean
}

export type UpdateFamilyInput = Partial<CreateFamilyInput>

export async function createFamily(data: CreateFamilyInput) {
    const result = await db.query(
        `INSERT INTO inventory.product_family (name, description, is_subscription_available, updated_at) 
         VALUES ($1, $2, $3, CURRENT_TIMESTAMP) RETURNING *`,
        [data.name, data.description ?? null, data.isSubscriptionAvailable]
    )
    return result.rows[0]
}

export async function getFamilies() {
    const result = await db.query(
        `SELECT * FROM inventory.product_family ORDER BY name ASC`
    )
    return result.rows
}

export async function getFamilyById(id: string) {
    const result = await db.query(
        `SELECT * FROM inventory.product_family WHERE id = $1`,
        [id]
    )
    return result.rows.length ? result.rows[0] : null
}

export async function updateFamily(id: string, data: UpdateFamilyInput) {
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (data.name !== undefined) {
        updates.push(`name = $${paramIndex++}`)
        values.push(data.name)
    }
    if (data.description !== undefined) {
        updates.push(`description = $${paramIndex++}`)
        values.push(data.description)
    }
    if (data.isSubscriptionAvailable !== undefined) {
        updates.push(`is_subscription_available = $${paramIndex++}`)
        values.push(data.isSubscriptionAvailable)
    }

    if (updates.length === 0) return getFamilyById(id)

    values.push(id)
    const result = await db.query(
        `UPDATE inventory.product_family SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
    )
    return result.rows.length ? result.rows[0] : null
}

export async function deleteFamily(id: string) {
    const result = await db.query(
        `DELETE FROM inventory.product_family WHERE id = $1 RETURNING id`,
        [id]
    )
    return (result.rowCount ?? 0) > 0
}
