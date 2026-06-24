# Controllers Directory

This directory operates as the **HTTP Traffic Cop** for your application.

### Rules:
1. Controllers are explicitly allowed to interact with Express `Request` and `Response` objects.
2. They pull standard variables out of `req.body`, `req.params`, or `req.query`.
3. **Agent Rule (`response.ts` convention)**: Controllers MUST NOT use `res.status().json()` directly. They must wrap all responses using the JSend utility functions (`sendSuccess`, `sendFail`, `sendError`) from `src/utils/response.ts`.
4. Controllers MUST NOT contain business logic or raw database queries directly. They strictly invoke functions from the `src/services/` layer and return the payload back to the client.
5. All payload validation must happen in the route definitions via the `validateRequest` middleware, meaning the controller can trust the shapes of `req.body` and `req.query`.
