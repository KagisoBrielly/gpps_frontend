import { db } from '@src/lib/db.js'
import crypto from 'crypto'
import { ProductType, ProductFormat } from '@src/validators/enums.js'
type CreateProductInput = {
    title: string
    price: number
    type: ProductType
    format: ProductFormat
    departmentId: string
    categoryId: string
    isbn?: string | undefined
    description?: string | undefined
    fileKey?: string | undefined
    fileSize?: number | undefined
    mimeType?: string | undefined
    publicationDate?: Date | string | undefined
    isSubscription?: boolean | undefined // Leaving this for backwards compat with the controller for now
    familyId?: string | undefined
    editionOrVersion?: string | undefined
    metadata?: any | undefined
}

/**
 * Inserts a highly typed Product into the PostgreSQL Inventory schema.
 * 
 * @param data - The parsed configuration payload matching the inventory model
 * @returns The active product database representation
 */
export async function createProduct(data: CreateProductInput) {
    const id = crypto.randomUUID()
    
    let extraMetadata = {}
    try {
        if (data.metadata) extraMetadata = JSON.parse(data.metadata)
    } catch(e) {}
    
    const metadata = {
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        ...extraMetadata
    }

    const client = await db.connect()
    try {
        await client.query('BEGIN')

        const result = await client.query(
            `INSERT INTO inventory.product 
            (id, title, price, product_type, format, department_id, category_id, isbn, description, file_key, metadata, publication_date, family_id, edition_or_version) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
            [
                id,
                data.title,
                data.price,
                data.type,
                data.format,
                data.departmentId,
                data.categoryId,
                data.isbn ?? null,
                data.description ?? null,
                data.fileKey ?? null,
                metadata,
                data.publicationDate ?? null,
                data.familyId ?? null,
                data.editionOrVersion ?? null
            ]
        )

        // Initialize stock level for the new product
        await client.query(
            `INSERT INTO inventory.inventory_level (product_id, available_stock, reserved_stock) VALUES ($1, 0, 0)`,
            [id]
        )

        await client.query('COMMIT')
        return result.rows[0]
    } catch (e) {
        await client.query('ROLLBACK')
        throw e
    } finally {
        client.release()
    }
}

/**
 * Searches the inventory DB for a specific product matching the UUID layout.
 */
export async function getProductById(id: string) {
    const result = await db.query(`SELECT * FROM inventory.product WHERE id = $1`, [id])
    return result.rows[0] || null
}

/**
 * Re-maps selective physical or pricing updates straight into the DB.
 */
export async function updateProduct(id: string, updateData: Partial<CreateProductInput>) {
    const updates = []
    const values: any[] = []
    let query = `UPDATE inventory.product SET `
    
    // Map camelCase DTO keys to the new snake_case column names
    const fieldMap: Record<string, string> = {
        title: 'title',
        price: 'price',
        type: 'product_type',
        format: 'format',
        departmentId: 'department_id',
        categoryId: 'category_id',
        isbn: 'isbn',
        description: 'description',
        fileKey: 'file_key',
        publicationDate: 'publication_date'
    }

    for (const [key, value] of Object.entries(updateData)) {
        if (value !== undefined && fieldMap[key]) {
            values.push(value)
            updates.push(`${fieldMap[key]} = $${values.length}`)
        }
    }

    // Special handling if stock was passed (it shouldn't be updated this way, but we prevent failure)
    if (updates.length === 0) return getProductById(id)

    query += updates.join(', ')
    values.push(id)
    query += ` WHERE id = $${values.length} RETURNING *`

    const result = await db.query(query, values)
    return result.rows[0] || null
}

/**
 * Deletes the product. Usually should only happen physically if no orders exist, otherwise soft delete!
 */
export async function deleteProduct(id: string) {
    const result = await db.query(`DELETE FROM inventory.product WHERE id = $1 RETURNING *`, [id])
    return result.rows[0] || null
}
