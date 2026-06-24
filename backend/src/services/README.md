# Services Layer

This directory contains the **Business Logic and Database Access Layer**.

### Rules for this folder:
1. **Agent Rule (`response.ts` convention)**: Services should **never** import Express `Request` or `Response` objects. They strictly take in raw data (strings, numbers, simple objects) and return data or throw standard JS Errors. Let the Controller catch these errors and wrap them via `response.ts`.
2. **Database isolation**: The `db` pool client is imported here. All database queries occur in these services. Controllers should never call `db.query()` directly.
3. **Co-locate your tests**: If you create `userService.ts`, you must create `userService.test.ts` directly beside it to unit test your business logic using Vitest.

### Example Flow:
`Router -> (validateRequest middleware) -> Controller -> Service -> Database -> Service -> Controller (sends JSend via response.ts) -> Client`
