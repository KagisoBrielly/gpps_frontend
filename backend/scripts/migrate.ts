import dotenv from 'dotenv';
import { runner } from 'node-pg-migrate';

dotenv.config();

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        console.error(`❌ Environment variable ${name} is not defined.`);
        process.exit(1);
    }
    return value;
}

const host     = requireEnv('DB_HOST');
const user     = requireEnv('DB_USER');
const password = requireEnv('DB_PASSWORD');
const port     = Number(process.env.DB_PORT ?? 5432);
const database = requireEnv('DB_NAME');

// Build the connection URL at runtime from individual env vars
const databaseUrl = `postgresql://${user}:${encodeURIComponent(password)}@${host}:${port}/${database}`;

// The direction ('up' | 'down') and optional count come from CLI args:
//   tsx scripts/migrate.ts up
//   tsx scripts/migrate.ts down 1
const [,, direction = 'up', countArg] = process.argv;

if (direction !== 'up' && direction !== 'down') {
    console.error(`❌ Unknown migration direction: '${direction}'. Use 'up' or 'down'.`);
    process.exit(1);
}

await runner({
    databaseUrl,
    dir: 'migrations',
    direction,
    count: countArg ? Number(countArg) : Infinity,
    verbose: true,
    migrationsTable: 'pgmigrations',
});
