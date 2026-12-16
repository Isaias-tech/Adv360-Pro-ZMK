import { defineConfig } from '@playwright/test';
import { COMPUTER_KEY } from './src/computer/computer.ts';

const port = 3611;
const baseURL = `http://localhost:${port}`;
const outDir = 'dist-e2e';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: true,
  use: {
    baseURL,
    channel: 'chrome',
    // Windows is chosen, as the tests press its keys. Without this, a Mac would show its own lessons.
    storageState: {
      cookies: [],
      origins: [{ origin: baseURL, localStorage: [{ name: COMPUTER_KEY, value: 'windows' }] }],
    },
  },
  webServer: {
    // Vite refuses a second process for one project; without --bypass-lock the tests fail while the tutorial is open.
    command:
      `npx vite build --outDir ${outDir} --bypass-lock && ` +
      `npx vite preview --outDir ${outDir} --port ${port} --bypass-lock`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
