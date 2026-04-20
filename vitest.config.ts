import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: ':memory:',
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long!!',
      JWT_EXPIRES_IN: '1h',
      LOG_LEVEL: 'error',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
