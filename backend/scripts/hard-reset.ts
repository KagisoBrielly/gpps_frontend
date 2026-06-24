/**
 * hard-reset.ts
 *
 * Nuclear reset: clears S3, drops + recreates the database,
 * applies init.sql as the source-of-truth schema, then generates
 * a fresh migration snapshot file so that subsequent `db:reset`
 * runs (which use migrate.ts up) have a migration to apply.
 */
import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
    S3Client,
    ListObjectsV2Command,
    DeleteObjectsCommand,
    type ObjectIdentifier,
} from '@aws-sdk/client-s3';

dotenv.config();

// ── Helpers ───────────────────────────────────────────────────────────────────

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        console.error(`❌ Environment variable ${name} is not defined.`);
        process.exit(1);
    }
    return value;
}

// ── Config ────────────────────────────────────────────────────────────────────

const host     = requireEnv('DB_HOST');
const user     = requireEnv('DB_USER');
const password = requireEnv('DB_PASSWORD');
const port     = Number(process.env.DB_PORT ?? 5432);
const dbName   = requireEnv('DB_NAME');

const S3_BUCKET = 'bookshop-files';

const s3 = new S3Client({
    region:   process.env.AWS_REGION ?? 'us-east-1',
    endpoint: process.env.S3_ENDPOINT ?? 'http://localhost:8333',
    credentials: {
        accessKeyId:     process.env.AWS_ACCESS_KEY_ID     ?? 'some_access_key',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'some_secret_key',
    },
    forcePathStyle: true,
});

// ── S3 reset ──────────────────────────────────────────────────────────────────

async function clearS3Bucket(): Promise<void> {
    console.log(`\n[S3] Clearing all objects from bucket '${S3_BUCKET}'...`);

    let totalDeleted = 0;
    let continuationToken: string | undefined;

    do {
        const listResp = await s3.send(new ListObjectsV2Command({
            Bucket:            S3_BUCKET,
            ContinuationToken: continuationToken,
        }));

        const objects: ObjectIdentifier[] = (listResp.Contents ?? []).map(obj => ({
            Key: obj.Key!,
        }));

        if (objects.length > 0) {
            await s3.send(new DeleteObjectsCommand({
                Bucket: S3_BUCKET,
                Delete: { Objects: objects, Quiet: true },
            }));
            totalDeleted += objects.length;
        }

        continuationToken = listResp.IsTruncated ? listResp.NextContinuationToken : undefined;
    } while (continuationToken);

    console.log(`[S3] ✅ Deleted ${totalDeleted} object(s) from '${S3_BUCKET}'.`);
}

// ── DB hard reset ─────────────────────────────────────────────────────────────

async function hardResetDB(): Promise<void> {
    // Step 1 — connect to maintenance db and drop/recreate the app db
    const adminClient = new pg.Client({ host, user, password, port, database: 'postgres' });

    try {
        await adminClient.connect();

        console.log(`\n[DB] Terminating existing connections to '${dbName}'...`);
        await adminClient.query(`
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = $1
            AND pid <> pg_backend_pid();
        `, [dbName]);

        console.log(`[DB] Dropping database '${dbName}'...`);
        await adminClient.query(`DROP DATABASE IF EXISTS ${dbName};`);

        console.log(`[DB] Creating fresh database '${dbName}'...`);
        await adminClient.query(`CREATE DATABASE ${dbName};`);
    } finally {
        await adminClient.end();
    }

    // Step 2 — connect to the fresh db and apply init.sql
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const initSqlPath = path.resolve(__dirname, '..', 'init.sql');
    const initSql = fs.readFileSync(initSqlPath, 'utf-8');

    const appClient = new pg.Client({ host, user, password, port, database: dbName });

    try {
        await appClient.connect();
        console.log(`[DB] Applying init.sql...`);
        await appClient.query(initSql);
        console.log('[DB] ✅ Hard reset complete — schema initialised from init.sql.');
    } catch (err) {
        console.error('[DB] ❌ Error applying init.sql:', err);
        process.exit(1);
    } finally {
        await appClient.end();
    }

    // Generate a fresh migration snapshot so `db:reset` (migrate.ts up) works
    generateMigrationSnapshot(initSql, __dirname);
}

// ── Migration snapshot generator ──────────────────────────────────────────────

/**
 * Writes a new timestamped migration file to /migrations/ whose `up` function
 * runs init.sql verbatim. This lets `db:reset` (which uses migrate.ts) recreate
 * the schema from the migration chain rather than failing with no tables.
 *
 * Any previous migration files are deleted first so there is always exactly
 * one snapshot reflecting the current init.sql.
 */
function generateMigrationSnapshot(initSql: string, scriptsDir: string): void {
    const migrationsDir = path.resolve(scriptsDir, '..', 'migrations');

    // Clear old snapshots
    if (fs.existsSync(migrationsDir)) {
        for (const file of fs.readdirSync(migrationsDir)) {
            fs.unlinkSync(path.join(migrationsDir, file));
        }
    } else {
        fs.mkdirSync(migrationsDir, { recursive: true });
    }

    const timestamp = Date.now();
    const filename  = `${timestamp}_init-schema-snapshot.js`;
    const filepath  = path.join(migrationsDir, filename);

    // Escape the SQL for embedding in a JS string literal
    const escapedSql = initSql
        .replace(/\\/g, '\\\\')
        .replace(/`/g,  '\\`')
        .replace(/\$/g, '\\$');

    const content = `
/**
 * Auto-generated migration snapshot from init.sql
 * Created by hard-reset.ts on ${new Date().toISOString()}
 *
 * DO NOT EDIT — regenerate by running: npm run db:hard-reset
 */

/** @type {import('node-pg-migrate').ColumnDefinitions | undefined} */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
export const up = (pgm) => {
    pgm.sql(\`${escapedSql}\`);
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
export const down = (pgm) => {
    pgm.sql(\`
        DROP SCHEMA IF EXISTS auth      CASCADE;
        DROP SCHEMA IF EXISTS inventory CASCADE;
        DROP SCHEMA IF EXISTS sales     CASCADE;
        DROP SCHEMA IF EXISTS logs      CASCADE;
    \`);
};
`.trimStart();

    fs.writeFileSync(filepath, content, 'utf-8');
    console.log(`[migrate] ✅ Generated migration snapshot: migrations/${filename}`);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
    await clearS3Bucket();
    await hardResetDB();
}

main();
