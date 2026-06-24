import express, { type Application, type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { toNodeHandler } from 'better-auth/node'
import { apiReference } from '@scalar/express-api-reference'
import { auth } from '@src/lib/auth.js'
import { openApiSpec } from '@src/lib/openapi.js'
import apiRouter from '@src/routes/index.js'
import { CustomApiResponse } from '@src/utils/response.js'

/**
 * Creates and configures the Express application.
 *
 * Exported separately from `index.ts` (the server entry point) so that
 * Supertest integration tests can import the app and spin up their own
 * ephemeral server without binding to a real port.
 */
const app: Application = express()

// ── HTTP Request Logger (Morgan) ─────────────────────────────────────────────
morgan.token('status-colored', (_req, res) => {
    const status = res.statusCode
    const color =
        status >= 500 ? '\x1b[31m' : // red
        status >= 400 ? '\x1b[33m' : // yellow
        status >= 300 ? '\x1b[36m' : // cyan
        '\x1b[32m'                   // green
    return `${color}${status}\x1b[0m`
})

app.use(morgan(
    '\x1b[90m:date[iso]\x1b[0m :method \x1b[1m:url\x1b[0m :status-colored :response-time ms — :res[content-length] bytes',
    {
        // Skip noise: docs UI, openapi spec, and static assets
        skip: (req) => req.url.startsWith('/docs') || req.url === '/openapi.json'
    }
))

app.use(cors({
    origin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
        : ['http://localhost:3000', 'http://localhost:5000'],
    credentials: true
}))


/**
 * Parse incoming JSON bodies.
 * Must be registered before any routes that read req.body.
 */
app.use(express.json())

// ── Application routes ────────────────────────────────────────────────────────
// IMPORTANT: mount our router BEFORE the Better Auth wildcard.
// Express matches routes in registration order, so our specific paths
// (e.g. GET /api/auth/session) are resolved before the wildcard
// (POST /api/auth/{*path}) swallows them.
app.use('/api', apiRouter)

// ── Better Auth native handler ────────────────────────────────────────────────
/**
 * Catches any Better Auth internal routes not handled by our own controllers
 * (e.g. OAuth callbacks, token refresh, email verification links).
 *
 * Express 5 requires the named wildcard syntax `{*path}` instead of bare `*`.
 */
app.all('/api/auth/{*path}', toNodeHandler(auth))

// ── API Documentation (Scalar) ───────────────────────────────────────────────────
/**
 * Serve the raw OpenAPI JSON spec at /openapi.json.
 * This allows other tools (Postman, Insomnia, code generators) to import the spec directly.
 */
app.get('/openapi.json', (_req: Request, res: Response) => {
    res.json(openApiSpec)
})

/**
 * Mount Scalar interactive API reference at /docs.
 * The UI reads the spec from /openapi.json and renders it with live "Try it" functionality.
 */
app.use(
    '/docs',
    apiReference({
        url: '/openapi.json',
        theme: 'purple',
        pageTitle: 'Botswana Government Bookshop — API Reference',
    })
)

// ── 404 handler ─────────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
    CustomApiResponse.fail(res, null, 'Route not found', 404)
})

// ── Global error handler ──────────────────────────────────────────────────────
/**
 * Catches any unhandled errors propagated by async route handlers.
 * Express 5 automatically catches async errors, so no try/catch wrappers
 * are needed in individual route handlers.
 *
 * @param err   - The thrown error
 * @param _req  - Unused request (all 4 params required by Express error-handler signature)
 * @param res   - Response used to send the 500
 * @param _next - Unused next (required to signal this is an error handler to Express)
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Unhandled Error]', err.message)
    CustomApiResponse.error(res, 'An unexpected server error occurred', 500)
})

export default app
