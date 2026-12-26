import { defineConfig } from '@playwright/test';
import { config } from 'dotenv';

config({ quiet: true });

const browserName = process.env.BROWSER || 'chromium';
if (browserName !== 'chromium' && browserName !== 'firefox' && browserName !== 'webkit') {
  throw new Error('BROWSER phải là chromium, firefox hoặc webkit.');
}

function timeout(name: string, fallback: number) {
  const value = Number(process.env[name] || fallback);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(name + ' phải là số nguyên dương.');
  }
  return value;
}

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: timeout('TEST_TIMEOUT_MS', 45_000),
  expect: { timeout: timeout('EXPECT_TIMEOUT_MS', 8_000) },
  reporter: [
    ['list', { printSteps: true }],
    ['html', { open: 'never' }],
    ['./tests/support/step-reporter.ts'],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://demo2.cybersoft.edu.vn',
    browserName,
    headless: process.env.HEADLESS !== 'false',
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 18_000,
  },
  projects: [
    { name: 'guest', testMatch: 'guest.spec.ts', dependencies: ['account'] },
    { name: 'account', testMatch: 'account.setup.ts' },
    { name: 'user-profile', testMatch: ['profile.spec.ts', 'profile-sections.spec.ts'], dependencies: ['account'] },
  ],
});
