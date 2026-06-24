# Routes Directory

This directory holds all the **Express Router definitions**.

### Rules:
1. Define the HTTP method and path for your endpoints here (e.g., `router.get('/', ...)`).
2. **Agent Rule (`validateRequest.ts`)**: Routes MUST validate incoming request payloads by placing the `validateRequest(schema)` middleware before the controller handler.
3. **Agent Rule (`response.ts` convention)**: Routes map directly to Controllers. They must not contain business logic. Ensure the bound Controllers utilize the `response.ts` utility methods to return standardized JSON responses.
