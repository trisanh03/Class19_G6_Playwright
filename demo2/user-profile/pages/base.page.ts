import type { Page } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) {}

  async open(path: string) {
    return this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async submitForm(button: ReturnType<Page['locator']>, endpoint: string, method: string) {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        reply => new URL(reply.url()).pathname.endsWith('/' + endpoint)
          && reply.request().method() === method,
        { timeout: 15_000 },
      ),
      button.click(),
    ]);
    return response;
  }
}
