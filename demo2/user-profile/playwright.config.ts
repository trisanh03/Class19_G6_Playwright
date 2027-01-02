import { defineConfig } from '@playwright/test';
import { environment } from './config/environment';

export default defineConfig({
  testDir: './tests',
  workers: environment.workers,
  fullyParallel: environment.workers > 1,
  forbidOnly: Boolean(process.env.CI),
  timeout: environment.timeouts.test,
  expect: { timeout: environment.timeouts.expect },
  reporter: [
    ['list', { printSteps: true }],
    ['html', { open: 'never' }],
    ['./tests/support/step-reporter.ts'],
  ],
  use: {
    baseURL: environment.baseURL,
    browserName: environment.browser,
    headless: environment.headless,
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: environment.trace ? 'retain-on-failure' : 'off',
    actionTimeout: environment.timeouts.action,
    navigationTimeout: environment.timeouts.navigation,
  },
  projects: [
    { name: 'guest', testMatch: 'guest.spec.ts', dependencies: ['account'] },
    { name: 'account', testMatch: 'account.setup.ts' },
    { name: 'public-content', testMatch: 'public-content.spec.ts' },
    { name: 'user-profile', testMatch: ['profile.spec.ts', 'profile-sections.spec.ts'], dependencies: ['account'] },
  ],
});
