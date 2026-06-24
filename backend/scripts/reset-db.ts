import pg from 'pg';
import dotenv from 'dotenv';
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
    forcePathStyle: true, // Required for SeaweedFS / S3-compatible services
});

// ── S3 reset ──────────────────────────────────────────────────────────────────

/**
 * Deletes all objects from the S3/SeaweedFS bucket without deleting the bucket
 * itself — this keeps the app from having to recreate it on next startup.
 */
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

// ── DB reset ──────────────────────────────────────────────────────────────────

// Connect to the maintenance 'postgres' database so we can DROP/CREATE the app database
const client = new pg.Client({
    host,
    user,
    password,
    port,
    database: 'postgres',
});

async function resetDB(): Promise<void> {
    try {
        await client.connect();

        console.log(`[DB] Terminating existing connections to '${dbName}'...`);
        await client.query(`
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = $1
            AND pid <> pg_backend_pid();
        `, [dbName]);

        console.log(`[DB] Dropping database '${dbName}'...`);
        await client.query(`DROP DATABASE IF EXISTS ${dbName};`);

        console.log(`[DB] Creating database '${dbName}'...`);
        await client.query(`CREATE DATABASE ${dbName};`);

        console.log('[DB] ✅ Database reset successfully.');
    } catch (err) {
        console.error('[DB] ❌ Error resetting database:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
    try {
        await clearS3Bucket();
    } catch (err) {
        console.warn('[S3] ⚠️ Failed to clear S3 bucket, continuing DB reset...', err instanceof Error ? err.message : err);
    }
    await resetDB();
}

main();

