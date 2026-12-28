import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The tests book days of the brief's October 2026 story, so "today" must not be the real one.
    env: { APP_NOW: '2026-10-23T14:00' },
  },
});
