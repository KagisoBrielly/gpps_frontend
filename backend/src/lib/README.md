# Lib Directory

This directory is used for **Singleton instantiations and Core Library configurations**.

### Rules:
1. This is where you configure and export global clients such as Prisma (`db.ts`), Better Auth (`auth.ts`), and other foundational configurations.
2. Services import the instances from this directory (e.g., `import { db } from '@src/lib/db.js'`).
3. These modules should focus on configuration and connection pooling rather than handling per-request business logic or controller formatting. For Express request/response formatting, see `src/utils/response.ts`.
