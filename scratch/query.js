import { db } from '../backend/src/lib/db.js';

async function main() {
    try {
        const res = await db.query('SELECT id, email, name, role, "userType", "idType", "countryOfOrigin" FROM auth."user"');
        console.table(res.rows);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
main();
