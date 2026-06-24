import pg from 'pg';

async function main() {
    const c = new pg.Client({
        host: 'localhost',
        user: 'postgres',
        password: 'password',
        database: 'bookstore',
        port: 5432,
    });
    await c.connect();

    const tables = await c.query(
        `SELECT table_schema, table_name
         FROM information_schema.tables
         WHERE table_schema NOT IN ('pg_catalog','information_schema')
           AND table_name != 'pgmigrations'
         ORDER BY table_schema, table_name`
    );

    console.log('=== Row counts per table ===');
    for (const r of tables.rows) {
        const countRes = await c.query(
            `SELECT COUNT(*) AS n FROM "${r.table_schema}"."${r.table_name}"`
        );
        const count = countRes.rows[0]?.n ?? '?';
        const label = count === '0' ? '  (empty)' : `  ⚠️  ${count} rows`;
        console.log(`  ${r.table_schema}.${r.table_name}${label}`);
    }

    const migrations = await c.query(
        `SELECT name, run_on FROM pgmigrations ORDER BY run_on`
    );
    console.log('\n=== Migrations applied ===');
    for (const r of migrations.rows) {
        console.log(' ', r.name, '|', new Date(r.run_on).toISOString());
    }

    await c.end();
}

main().catch(e => { console.error(e.message); process.exit(1); });

