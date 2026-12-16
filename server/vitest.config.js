import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/helpers/setup.js'],
    testTimeout: 30000,
    hookTimeout: 300000,
    fileParallelism: false
  }
});
