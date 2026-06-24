import { db } from '@src/lib/db.js'
import crypto from 'crypto'

export async function createDownloadAccess(userId: string, productId: string, maxDownloads: number = 3, expiresInDays: number = 7) {
    const id = crypto.randomUUID()
    const downloadToken = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + expiresInDays)

    const result = await db.query(
        `INSERT INTO sales."DownloadAccess" (id, "userId", "productId", "downloadToken", "maxDownloads", "expiresAt", "downloadCount")
         VALUES ($1, $2, $3, $4, $5, $6, 0) RETURNING *`,
        [id, userId, productId, downloadToken, maxDownloads, expiresAt]
    )
    return result.rows[0] || null
}

export async function getDownloadAccessByUser(userId: string) {
    const result = await db.query(
        `SELECT d.*, row_to_json(p.*) as product 
         FROM sales."DownloadAccess" d 
         LEFT JOIN inventory."Product" p ON d."productId" = p.id 
         WHERE d."userId" = $1 ORDER BY d."expiresAt" DESC`,
        [userId]
    )
    return result.rows
}

export async function getDownloadAccessById(id: string) {
    const result = await db.query(
        `SELECT d.*, row_to_json(p.*) as product 
         FROM sales."DownloadAccess" d 
         LEFT JOIN inventory."Product" p ON d."productId" = p.id 
         WHERE d.id = $1`,
        [id]
    )
    return result.rows[0] || null
}

export async function incrementDownloadCount(id: string) {
    const result = await db.query(
        `UPDATE sales."DownloadAccess" SET "downloadCount" = "downloadCount" + 1 WHERE id = $1 RETURNING *`,
        [id]
    )
    return result.rows[0] || null
}

export async function updateDownloadAccess(id: string, maxDownloads?: number, expiresAt?: Date) {
    const updates = []
    const values = []
    let query = `UPDATE sales."DownloadAccess" SET `

    if (maxDownloads !== undefined) {
        values.push(maxDownloads)
        updates.push(`"maxDownloads" = $${values.length}`)
    }
    if (expiresAt) {
        values.push(expiresAt)
        updates.push(`"expiresAt" = $${values.length}`)
    }

    if (updates.length === 0) return getDownloadAccessById(id)

    query += updates.join(', ')
    values.push(id)
    query += ` WHERE id = $${values.length} RETURNING *`

    const result = await db.query(query, values)
    return result.rows[0] || null
}

export async function deleteDownloadAccess(id: string) {
    const result = await db.query(`DELETE FROM sales."DownloadAccess" WHERE id = $1 RETURNING *`, [id])
    return result.rows[0] || null
}
