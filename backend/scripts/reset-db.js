import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Connect to the default 'postgres' database to drop and recreate 'bookstore'
if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL environment variable is not defined.');
    process.exit(1);
}

const connectionString = process.env.DATABASE_URL;

// We need to connect to 'postgres' instead of 'bookstore' to drop it
const defaultConnectionString = connectionString.replace(/\/bookstore$/, '/postgres');

const client = new pg.Client({ connectionString: defaultConnectionString });

async function resetDB() {
    try {
        await client.connect();
        
        console.log('Terminating existing connections...');
        await client.query(`
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = 'bookstore'
            AND pid <> pg_backend_pid();
        `);

        console.log('Dropping database bookstore...');
        await client.query('DROP DATABASE IF EXISTS bookstore;');
        
        console.log('Creating database bookstore...');
        await client.query('CREATE DATABASE bookstore;');
        
        console.log('Database reset successfully.');
    } catch (err) {
        console.error('Error resetting database:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
}

resetDB();
