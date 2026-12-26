import { expect, test as base } from '@playwright/test';
import { AccountPage, type Account } from '../../pages/account.page';
import { ProfilePage } from '../../pages/profile.page';
import { loadAccount } from './account-data';

export const test = base.extend<{
  accountPage: AccountPage;
  profile: ProfilePage;
  account: Account;
}>({
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  profile: async ({ page }, use) => use(new ProfilePage(page)),
  account: async ({ accountPage }, use) => {
    const account = await loadAccount();
    await base.step('Đăng nhập vào tài khoản thử nghiệm', async () => {
      const response = await accountPage.login(account.username, account.password);
      expect(response.status(), 'HTTP đăng nhập').toBe(200);
      await expect(accountPage.profileLink).toBeVisible();
    });
    await use(account);
  },
});
