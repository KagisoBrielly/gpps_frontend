import { betterAuth } from "better-auth";
import { Pool } from "pg";
import dotenv from 'dotenv';
dotenv.config();

/**
 * Dedicated Postgres pool for Better Auth.
 *
 * Better Auth's built-in Kysely adapter uses un-qualified table names
 * (e.g. SELECT * FROM "user") so the connection's search_path must be
 * set to the schema that contains those tables. We use the `auth` schema
 * to keep Better Auth tables isolated from the rest of the application.
 *
 * The application's main pool (src/lib/db.ts) keeps the default
 * search_path and is used for all other queries.
 */
const authPool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    options: '-c search_path=auth',
})

/**
 * The main Better Auth instance configured for this application.
 * Uses the auth-scoped pool so table lookups resolve correctly.
 */
export const auth = betterAuth({
    database: authPool,
    baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:5000',
    emailAndPassword: {
        enabled: true
    },
    trustedOrigins: [
        process.env.CLIENT_URL || 'http://localhost:3000',
        'http://localhost:3001',
    ],
    socialProviders: {
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        },
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "CUSTOMER",
                input: false,      // Prevent setting role on signup from client
            },
            idNumber: {
                type: "string",
                required: false,
                input: true,
            },
            idExpiry: {
                type: "string",
                required: false,
                input: true,
            },
            userType: {
                type: "string",
                required: true,
                defaultValue: "CITIZEN",
                input: true,
            },
            idType: {
                type: "string",
                required: true,
                defaultValue: "NATIONAL_ID",
                input: true,
            },
            countryOfOrigin: {
                type: "string",
                required: false,
                input: true,
            },
            firstName: {
                type: "string",
                required: true,
                input: true,
            },
            lastName: {
                type: "string",
                required: true,
                input: true,
            },
        },
    },
});