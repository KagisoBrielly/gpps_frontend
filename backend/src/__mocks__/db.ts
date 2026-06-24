import { vi, beforeEach } from "vitest"

// Simple mock for pg pool
export const pgMock = {
    query: vi.fn(),
    connect: vi.fn(),
}

// 3. Clear mocks in every test to avoid data leakage
beforeEach(() => {
    vi.clearAllMocks()
})
