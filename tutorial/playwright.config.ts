import { defineConfig } from '@playwright/test';

const port = 3611;
const outDir = 'dist-e2e';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: true,
  use: {
    baseURL: `http://localhost:${port}`,
    channel: 'chrome',
  },
  webServer: {
    // Vite refuses a second process for one project; without --bypass-lock the tests fail while the tutorial is open.
    command:
      `npx vite build --outDir ${outDir} --bypass-lock && ` +
      `npx vite preview --outDir ${outDir} --port ${port} --bypass-lock`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
