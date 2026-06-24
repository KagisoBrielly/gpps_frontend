import { db } from '@src/lib/db.js'
import crypto from 'crypto'

/**
 * Creates a new Audit Log entry when a system action occurs.
 * 
 * @param action - The string detailing what action occurred (e.g. 'CREATED_ORDER').
 * @param userId - The Better Auth String ID of the user performing the action.
 * @returns The newly created AuditLog database record.
 */
export async function logAction(action: string, userId: string, resourceId?: string, details?: string, ipAddress?: string) {
    const id = crypto.randomUUID()
    const result = await db.query(
        `INSERT INTO logs."AuditLog" (id, "userId", action, "resourceId", details, "ipAddress")
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [id, userId, action, resourceId ?? null, details ?? null, ipAddress ?? null]
    )
    return result.rows[0] || null
}

/**
 * Retrieves all Audit Logs associated with a specific user.
 * 
 * @param userId - The String ID of the user to query.
 * @returns An array of AuditLog objects, ordered by timestamp descending.
 */
export async function getLogsByUser(userId: string) {
    const result = await db.query(
        `SELECT * FROM logs."AuditLog" WHERE "userId" = $1 ORDER BY timestamp DESC`,
        [userId]
    )
    return result.rows
}

/**
 * Retrieves a single Audit Log by its ID.
 * 
 * @param id - The UUID of the Audit Log.
 * @returns The AuditLog object, or null.
 */
export async function getLogById(id: string) {
    const result = await db.query(`SELECT * FROM logs."AuditLog" WHERE id = $1`, [id])
    return result.rows[0] || null
}

/**
 * Deletes a specific Audit Log. Note: In many compliant systems, this operation
 * should be restricted, but provided here for complete CRUD coverage.
 * 
 * @param id - The UUID of the Audit Log to remove.
 * @returns Details surrounding the deleted AuditLog.
 */
export async function deleteLog(id: string) {
    const result = await db.query(`DELETE FROM logs."AuditLog" WHERE id = $1 RETURNING *`, [id])
    return result.rows[0] || null
}
