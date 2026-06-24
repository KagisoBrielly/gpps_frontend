# Utils Directory

This directory is specifically reserved for **pure generic utility helper scripts**.

### Rules:
1. Functions here must never assume a database context. They must perform isolated formatting, parsing, math logic, etc.
2. **Agent Rule (`response.ts` convention)**: The `response.ts` file acts as the universal standard for Express APIs. It provides `sendSuccess`, `sendFail`, and `sendError` helpers to ensure all endpoints return standardized JSend Envelope footprints. All controllers MUST use these helpers.
