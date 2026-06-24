import 'dotenv/config';
import { db } from '../src/lib/db.js';
import * as s3Service from '../src/services/s3.service.js';
import { signUp, setUserRole, type Role } from '../src/services/auth.service.js';
import crypto from 'crypto';

// A reliable dummy PDF url to simulate government documents without hitting 404s or anti-bot blocks
const DUMMY_PDF_URL = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

const documents = [
    { title: 'Constitution of the Republic', type: 'DIGITAL', format: 'PDF', price: 0.00, familyIndex: 1, edition: 'Rev 2025' },
    { title: 'National Budget 2025',          type: 'DIGITAL', format: 'PDF', price: 15.00, familyIndex: 2, edition: 'Vol I' },
    { title: 'Health Policy Guidelines',      type: 'DIGITAL', format: 'PDF', price: 0.00, familyIndex: null, edition: null },
    { title: 'Education Act',                 type: 'DIGITAL', format: 'PDF', price: 5.50, familyIndex: 1, edition: 'Cap 58:01' },
    { title: 'Annual Audit Report',           type: 'DIGITAL', format: 'PDF', price: 0.00, familyIndex: null, edition: null },
    { title: 'The Botswana Gazette Vol LXI',  type: 'DIGITAL', format: 'PDF', price: 10.00, familyIndex: 0, edition: 'Vol. LXI, No. 10' }
];

const roles: { role: Role, email: string, first: string, last: string }[] = [
    { role: 'ADMIN', email: 'admin@gov.bw', first: 'System', last: 'Admin' },
    { role: 'CUSTOMER', email: 'john@example.com', first: 'John', last: 'Citizen' },
    { role: 'LIBRARIAN', email: 'librarian@gov.bw', first: 'Head', last: 'Librarian' },
    { role: 'MINISTRY_PUBLISHER', email: 'publisher@gov.bw', first: 'Ministry', last: 'Publisher' },
    { role: 'AUDITOR', email: 'auditor@gov.bw', first: 'Lead', last: 'Auditor' }
];

async function seed() {
    console.log('🌱 Starting database seed...');
    
    try {
        // 1. Ensure S3 bucket exists
        await s3Service.initS3Bucket();

        // 2. Seed Users via Better Auth signUp flow
        console.log('Seeding Users...');
        for (const r of roles) {
            try {
                const result = await signUp({
                    firstName: r.first,
                    lastName: r.last,
                    email: r.email,
                    password: 'Admin@123',
                    idNumber: `1234${Math.floor(Math.random() * 100000)}`,
                    idExpiry: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10).toISOString(),
                    userType: 'CITIZEN',
                    idType: 'NATIONAL_ID'
                });
                
                await setUserRole(result.user.user.id, r.role);
                console.log(`✅ Seeded User: ${r.email} (${r.role})`);
            } catch (err: any) {
                if (err.message?.includes('already exists')) {
                    console.log(`⚠️ User ${r.email} already exists, skipping.`);
                } else {
                    throw err;
                }
            }
        }

        // 3. Seed Departments (Ministries)
        console.log('Seeding Departments...');
        const deptHealthId  = crypto.randomUUID();
        const deptFinanceId = crypto.randomUUID();
        
        await db.query(`
            INSERT INTO inventory.department (id, name, code) 
            VALUES 
                ($1, 'Ministry of Health',  'MOH'),
                ($2, 'Ministry of Finance', 'MOF')
        `, [deptHealthId, deptFinanceId]);

        // 4. Seed Categories
        console.log('Seeding Categories...');
        const catActsId    = crypto.randomUUID();
        const catReportsId = crypto.randomUUID();
        
        await db.query(`
            INSERT INTO inventory.category (id, name) 
            VALUES 
                ($1, 'Acts & Laws'),
                ($2, 'Reports & Policies')
        `, [catActsId, catReportsId]);

        // 4.5 Seed Product Families
        console.log('Seeding Product Families (Serials)...');
        const famIds = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
        await db.query(`
            INSERT INTO inventory.product_family (id, name, description, is_subscription_available)
            VALUES 
                ($1, 'The Botswana Gazette', 'The official gazette of the government of Botswana', true),
                ($2, 'Statute Law', 'Statute Laws of Botswana', false),
                ($3, 'Hansard', 'Official parliamentary debates', true)
        `, [famIds[0], famIds[1], famIds[2]]);

        // 5. Download and Upload 5 PDFs, then seed Products
        console.log('Downloading and uploading 5 sample government documents to SeaweedFS...');
        
        const response    = await fetch(DUMMY_PDF_URL);
        const arrayBuffer = await response.arrayBuffer();
        const buffer      = Buffer.from(arrayBuffer);
        
        for (let i = 0; i < documents.length; i++) {
            const doc = documents[i]!;
            
            try {
                const filename = `${doc.title.replace(/ /g, '_')}.pdf`;
                let fileKey: string | null = null;
                
                try {
                    fileKey = await s3Service.uploadFileToS3(buffer, filename, 'application/pdf');
                    console.log(`✅ Uploaded to SeaweedFS: ${fileKey}`);
                } catch (s3Err) {
                    console.warn(`⚠️ Failed to upload ${filename} to SeaweedFS. Seeding without file.`, s3Err instanceof Error ? s3Err.message : s3Err);
                }

                const productId = crypto.randomUUID();
                const deptId    = i % 2 === 0 ? deptHealthId : deptFinanceId;
                const catId     = i < 2       ? catActsId    : catReportsId;
                const familyId  = doc.familyIndex !== null ? famIds[doc.familyIndex] : null;

                await db.query(`
                    INSERT INTO inventory.product
                        (id, title, price, product_type, format, file_key, department_id, category_id, family_id, edition_or_version)
                    VALUES
                        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                `, [productId, doc.title, doc.price, doc.type, doc.format, fileKey, deptId, catId, familyId, doc.edition]);

                console.log(`✅ Seeded product: ${doc.title}`);
            } catch (err) {
                console.error(`❌ Error seeding product ${doc.title}:`, err);
            }
        }

        // 6. Seed Carts and Orders
        console.log('Seeding Carts and Orders...');
        const { rows: users } = await db.query(`SELECT id FROM auth."user" LIMIT 5`);
        const { rows: products } = await db.query(`SELECT id, price FROM inventory.product LIMIT 5`);
        
        if (users.length >= 3 && products.length >= 2) {
            // Seed Carts
            for (let i = 0; i < 3; i++) {
                const cartId = crypto.randomUUID();
                try {
                    await db.query(`
                        INSERT INTO sales.cart (id, user_id) VALUES ($1, $2)
                        ON CONFLICT (user_id) DO NOTHING
                    `, [cartId, users[i].id]);
                    
                    // Add items to cart
                    await db.query(`
                        INSERT INTO sales.cart_item (cart_id, product_id, quantity) 
                        VALUES ($1, $2, $3)
                        ON CONFLICT DO NOTHING
                    `, [cartId, products[i % products.length].id, 1]);
                } catch (e) {
                    console.log(`⚠️ Skipping cart seeding for user ${users[i].id} (might already exist)`);
                }
            }

            // Seed Orders
            for (let i = 0; i < 4; i++) {
                const orderId = crypto.randomUUID();
                const product = products[i % products.length];
                const quantity = (i % 2) + 1;
                const total = Number(product.price) * quantity;
                
                try {
                    await db.query(`
                        INSERT INTO sales.orders (id, user_id, total_amount, status) 
                        VALUES ($1, $2, $3, $4)
                    `, [orderId, users[i % users.length].id, total, i % 2 === 0 ? 'PENDING' : 'COMPLETED']);
                    
                    await db.query(`
                        INSERT INTO sales.order_item (order_id, product_id, price, quantity) 
                        VALUES ($1, $2, $3, $4)
                    `, [orderId, product.id, product.price, quantity]);
                } catch (e) {
                    console.log(`⚠️ Error seeding order:`, e instanceof Error ? e.message : String(e));
                }
            }
            console.log('✅ Seeded carts and orders');
        }

        console.log('✅ Seed completed successfully!');
    } catch (error) {
        console.error('❌ Seeding failed:', error);
    } finally {
        process.exit(0);
    }
}

seed();
