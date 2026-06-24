import { db } from '@src/lib/db.js'
import crypto from 'crypto'

export async function createDepartment(name: string, code: string) {
    const id = crypto.randomUUID()
    const result = await db.query(
        `INSERT INTO inventory.department (id, name, code) VALUES ($1, $2, $3) RETURNING *`,
        [id, name, code]
    )
    return result.rows[0]
}

export async function getDepartments() {
    const result = await db.query(`SELECT * FROM inventory.department ORDER BY name ASC`)
    return result.rows
}

export async function getDepartmentById(id: string) {
    const result = await db.query(`SELECT * FROM inventory.department WHERE id = $1`, [id])
    return result.rows[0] || null
}

export async function updateDepartment(id: string, name?: string, code?: string) {
    const updates = []
    const values: any[] = []
    let query = `UPDATE inventory.department SET `
    
    if (name !== undefined) {
        values.push(name)
        updates.push(`name = $${values.length}`)
    }
    if (code !== undefined) {
        values.push(code)
        updates.push(`code = $${values.length}`)
    }
    
    if (updates.length === 0) return getDepartmentById(id)
    
    query += updates.join(', ')
    values.push(id)
    query += ` WHERE id = $${values.length} RETURNING *`
    
    const result = await db.query(query, values)
    return result.rows[0]
}

export async function deleteDepartment(id: string) {
    const result = await db.query(`DELETE FROM inventory.department WHERE id = $1 RETURNING *`, [id])
    return result.rows[0] || null
}
