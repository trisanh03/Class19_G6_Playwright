export type BrowserType = "chromium" | "firefox" | "webkit";

export const config = {
  baseURL: process.env.BASE_URL || "https://demo2.cybersoft.edu.vn",
  browser: (process.env.BROWSER as BrowserType) || "chromium",
  headless: process.env.HEADLESS !== "false",
  testTimeout: Number(process.env.TEST_TIMEOUT) || 180_000,
  actionTimeout: Number(process.env.ACTION_TIMEOUT) || 10_000,
};