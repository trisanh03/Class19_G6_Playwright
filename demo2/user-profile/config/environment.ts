import { config } from 'dotenv';

config({ quiet: true });

function positiveInteger(name: string, fallback: number) {
  const value = Number(process.env[name] || fallback);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(name + ' phải là số nguyên dương.');
  }
  return value;
}

const browser = process.env.BROWSER || 'chromium';
if (browser !== 'chromium' && browser !== 'firefox' && browser !== 'webkit') {
  throw new Error('BROWSER phải là chromium, firefox hoặc webkit.');
}

export const hasConfiguredAccount = Boolean(process.env.PROFILE_USERNAME);
const workers = positiveInteger('PROFILE_WORKERS', 1);

if (hasConfiguredAccount && workers > 1) {
  throw new Error('Tài khoản QA cấu hình sẵn chỉ hỗ trợ một worker.');
}

export const environment = {
  baseURL: process.env.BASE_URL || 'https://demo2.cybersoft.edu.vn',
  browser,
  headless: process.env.HEADLESS !== 'false',
  workers,
  trace: process.env.PROFILE_TRACE !== 'false' && !hasConfiguredAccount,
  timeouts: {
    test: positiveInteger('TEST_TIMEOUT_MS', 45_000),
    expect: positiveInteger('EXPECT_TIMEOUT_MS', 8_000),
    action: positiveInteger('ACTION_TIMEOUT_MS', 10_000),
    navigation: positiveInteger('NAVIGATION_TIMEOUT_MS', 18_000),
    response: positiveInteger('RESPONSE_TIMEOUT_MS', 15_000),
  },
} as const;
