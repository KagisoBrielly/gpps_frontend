import { db } from '@src/lib/db.js'

/**
 * Retrieves a generic User payload attached to their Better Auth object.
 * 
 * @param id - The standard Better Auth String ID of the user.
 * @returns The complex User object payload, or null if missing.
 */
export async function getUserById(id: string) {
    const result = await db.query(`SELECT * FROM auth.users WHERE id = $1`, [id])
    return result.rows[0] || null
}

/**
 * Retrieves a list of users matching a specific role.
 * 
 * @param role - The database Role enum (e.g. 'CITIZEN', 'ADMIN', 'LIBRARIAN').
 * @returns An array of matching User records.
 */
export async function getUsersByRole(role: 'CUSTOMER' | 'ADMIN' | 'LIBRARIAN') {
    const result = await db.query(`SELECT * FROM auth.users WHERE role = $1`, [role])
    return result.rows
}

/**
 * Updates a specific user's system role. Useful for internal admin dashboards.
 * 
 * @param id - The ID of the User to modify.
 * @param role - The new Role enum to assign to this User.
 * @returns The updated User object.
 */
export async function updateUserRole(id: string, role: 'CUSTOMER' | 'ADMIN' | 'LIBRARIAN') {
    const result = await db.query(`UPDATE auth.users SET role = $1 WHERE id = $2 RETURNING *`, [role, id])
    return result.rows[0] || null
}
