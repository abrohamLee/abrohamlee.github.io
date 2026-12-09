import { defineConfig } from '@playwright/test';

// Two builds: one with sample posts, one with no posts (the launch state).
const build = (content: string, out: string, port: number) => ({
  command: `CONTENT_ROOT=${content} DATA_OVERRIDES=${content.includes("empty") ? "" : "tests/fixtures/data"} npx astro build --outDir ${out} && node tests/serve.mjs ${out} ${port}`,
  port,
  reuseExistingServer: false,
  timeout: 180_000,
});

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'line',
  use: { channel: 'chrome' },
  webServer: [
    build('tests/fixtures/content', 'dist-fixtures', 4401),
    build('tests/fixtures/empty', 'dist-empty', 4402),
  ],
  projects: [
    { name: 'fixtures', testIgnore: /empty\.spec\.ts/, use: { baseURL: 'http://127.0.0.1:4401' } },
    { name: 'empty', testMatch: /empty\.spec\.ts/, use: { baseURL: 'http://127.0.0.1:4402' } },
  ],
});
