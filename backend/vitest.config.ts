import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'
import { resolve } from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: resolve(__dirname, '.env') })

export default defineConfig({
    plugins: [tsconfigPaths()],
    resolve: {
        alias: {
            '@src': resolve(__dirname, './src'),
        },
    },
    test: {
        globals: true, // Allows using 'describe', 'it', 'expect' without importing them
        environment: "node",
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
        }
    }
})