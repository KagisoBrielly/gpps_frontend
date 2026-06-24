import { describe, it, expect, beforeEach, vi } from 'vitest'
import { db } from '@src/lib/db.js'

vi.mock('@src/lib/db.js', () => ({
    db: {
        query: vi.fn(),
        connect: vi.fn()
    }
}))

const pgMock = db as any
import { createProduct, getProductById, updateProduct } from './product.service.js'
import { faker } from '@faker-js/faker'

describe('Product Service', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should successfully map createProduct with randomly generated payloads via Faker', async () => {
        const dummyTitle = faker.commerce.productName()
        const dummyPrice = parseFloat(faker.commerce.price({ min: 5, max: 100 }))
        const dummyDepartmentId = faker.string.uuid()
        const dummyCategoryId = faker.string.uuid()

        const mockProduct = {
            id: faker.string.uuid(),
            title: dummyTitle,
            isbn: null,
            description: null,
            file_key: null,
            metadata: null,
            price: dummyPrice,
            product_type: "DIGITAL",
            format: "EBOOK",
            department_id: dummyDepartmentId,
            category_id: dummyCategoryId
        }

        const mockClient = {
            query: vi.fn().mockImplementation(async (queryStr: string) => {
                if (queryStr.includes('INSERT INTO inventory.product')) return { rows: [mockProduct] }
                return { rows: [] }
            }),
            release: vi.fn()
        }
        pgMock.connect.mockResolvedValue(mockClient as any)

        const result = await createProduct({ 
            title: dummyTitle, 
            price: dummyPrice, 
            type: 'DIGITAL', 
            format: 'EBOOK', 
            departmentId: dummyDepartmentId, 
            categoryId: dummyCategoryId 
        })

        expect(result.title).toBe(dummyTitle)
        expect(mockClient.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO inventory.product'),
            expect.arrayContaining([dummyTitle, dummyPrice, 'DIGITAL', 'EBOOK', dummyDepartmentId, dummyCategoryId])
        )
        expect(mockClient.query).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO inventory.inventory_level'),
            expect.any(Array)
        )
        expect(mockClient.release).toHaveBeenCalled()
    })

    it('should retrieve a product safely via mapped ID param', async () => {
        const fakeId = faker.string.uuid()
        const mockProduct = {
            id: fakeId,
            title: faker.commerce.productName(),
            isbn: null,
            description: null,
            file_key: null,
            metadata: null,
            price: 10.0,
            product_type: "PHYSICAL",
            format: "HARDCOPY",
            department_id: faker.string.uuid(),
            category_id: faker.string.uuid()
        }

        pgMock.query.mockResolvedValue({ rows: [mockProduct], rowCount: 1 } as any)

        const result = await getProductById(fakeId)
        expect(result?.id).toStrictEqual(fakeId)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM inventory.product WHERE id = $1'),
            [fakeId]
        )
    })

    it('should execute a safe numerical update transaction', async () => {
        const fakeId = faker.string.uuid()
        const newPrice = parseFloat(faker.commerce.price({ min: 10, max: 200 }))
        const updatedProduct = {
            id: fakeId,
            title: faker.commerce.productName(),
            isbn: null,
            description: null,
            file_key: null,
            metadata: null,
            price: newPrice,
            product_type: "PHYSICAL",
            format: "HARDCOPY",
            department_id: faker.string.uuid(),
            category_id: faker.string.uuid()
        }
        
        pgMock.query.mockResolvedValue({ rows: [updatedProduct], rowCount: 1 } as any)

        const result = await updateProduct(fakeId, { price: newPrice })
        expect(result.price).toBe(newPrice)
        expect(pgMock.query).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE inventory.product SET price = $1 WHERE id = $2'),
            [newPrice, fakeId]
        )
    })
})
