import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // png tests decode fonts on first use
    testTimeout: 20_000,
  },
})
