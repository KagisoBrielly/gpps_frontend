# Middlewares Directory

This directory contains **Express Middleware functions**.

### Rules:
1. Middlewares are functions that intersect the Request/Response cycle before it hits the Controller.
2. **Agent Rule (`validateRequest.ts`)**: Every route should validate incoming data payloads (body, query, params) using the `validateRequest` middleware combined with a Zod schema. If the payload fails validation, `validateRequest` automatically intercepts it and returns a `400 Fail` using the `response.ts` wrapper.
3. Every middleware must execute `next()` if successful, or completely handle the Response output (e.g., `sendError(res, ...)` or `sendFail(res, ...)`) if it fails.
