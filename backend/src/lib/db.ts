import { Pool } from 'pg'
import dotenv from 'dotenv'
dotenv.config()

function requireEnv(name: string): string {
    const value = process.env[name];
    if (value === undefined) {
        throw new Error(`Environment variable ${name} is missing.`);
    }
    return value;
}

/**
 * Creates a raw Postgres connection pool.
 */
const pool = new Pool({
    user: process.env.DB_USER,
    password: requireEnv('DB_PASSWORD').trim(),
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    max: Number(process.env.DB_POOL_MAX),
    idleTimeoutMillis: Number(process.env.DB_POOL_IDLE),
    connectionTimeoutMillis: Number(process.env.DB_CONNECTION_TIMEOUT)
})

/**
 * The globally accessible Postgres database pool.
 */
export const db = pool

// Test connection
pool.connect()
    .then((client) => {
        console.log('✅ Connected to Postgres database')
        client.release()
    })
    .catch((err) => {
        console.error('❌ Database connection error', err.stack)
    })