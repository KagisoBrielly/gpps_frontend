/**
 * Server entry point.
 *
 * Imports the Express app from `app.ts` (which holds all configuration) and
 * binds it to a TCP port. Kept intentionally thin so that `app.ts` can be
 * imported in tests without triggering a real socket listen.
 */
import 'dotenv/config'
import app from '@src/app.js'
import { initS3Bucket } from '@src/services/s3.service.js'

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000

app.listen(PORT, async () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📖 Health check: http://localhost:${PORT}/api/health`)
    
    // Initialize S3 bucket connection
    await initS3Bucket()
})
