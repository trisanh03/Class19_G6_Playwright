import { expect, test as base } from '@playwright/test';
import { hasConfiguredAccount } from '../../config/environment';
import { AccountPage, type Account } from '../../pages/account.page';
import { ProfilePage } from '../../pages/profile.page';
import { accountForRun, loadAccount } from './account-data';
import { registerAccount } from './register-account';

export const test = base.extend<{
  accountPage: AccountPage;
  profile: ProfilePage;
  account: Account;
}, {
  workerAccount: Account;
}>({
  workerAccount: [async ({ browser }, use, workerInfo) => {
    if (workerInfo.config.workers === 1) {
      await use(await loadAccount());
      return;
    }

    if (hasConfiguredAccount) {
      throw new Error('Bỏ tùy chọn --workers hoặc bỏ cấu hình tài khoản QA có sẵn.');
    }

    const { account } = accountForRun();
    const context = await browser.newContext({ baseURL: workerInfo.project.use.baseURL });
    try {
      await registerAccount(new AccountPage(await context.newPage()), account);
    } finally {
      await context.close();
    }

    await use(account);
  }, { scope: 'worker' }],
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  profile: async ({ page }, use) => use(new ProfilePage(page)),
  account: async ({ accountPage, workerAccount }, use) => {
    await base.step('Đăng nhập vào tài khoản thử nghiệm', async () => {
      const response = await accountPage.login(workerAccount.username, workerAccount.password);
      expect(response.status(), 'HTTP đăng nhập').toBe(200);
      await expect(accountPage.profileLink).toBeVisible();
    });
    await use(workerAccount);
  },
});
