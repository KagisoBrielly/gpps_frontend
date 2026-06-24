import { db } from '@src/lib/db.js'
import crypto from 'crypto'

export async function createCategory(name: string) {
    const existing = await db.query(`SELECT id FROM inventory.category WHERE name = $1`, [name])
    if (existing.rows.length > 0) {
        throw new Error('Category already exists')
    }
    const id = crypto.randomUUID()
    const result = await db.query(
        `INSERT INTO inventory.category (id, name) VALUES ($1, $2) RETURNING *`,
        [id, name]
    )
    return result.rows[0]
}

export async function getAllCategories() {
    const result = await db.query(`SELECT * FROM inventory.category`)
    return result.rows
}

export async function getCategoryById(id: string) {
    const result = await db.query(`SELECT * FROM inventory.category WHERE id = $1`, [id])
    return result.rows[0] || null
}

export async function updateCategory(id: string, name: string) {
    const result = await db.query(
        `UPDATE inventory.category SET name = $1 WHERE id = $2 RETURNING *`,
        [name, id]
    )
    return result.rows[0]
}

export async function deleteCategory(id: string) {
    const result = await db.query(`DELETE FROM inventory.category WHERE id = $1 RETURNING *`, [id])
    return result.rows[0] || null
}
