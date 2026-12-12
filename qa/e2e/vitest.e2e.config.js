import { defineConfig } from 'vitest/config';

// Separate from the unit tests: these need QA_DIR and real replies.
export default defineConfig({
  test: { include: ['qa/e2e/*.e2e.js'], testTimeout: 600000 }
});
