import { expect, test } from '@playwright/test';
import { AccountPage } from '../pages/account.page';
import { accountForRun, saveAccount } from './support/account-data';
import { registerAccount } from './support/register-account';

test('Chuẩn bị tài khoản QA cho bộ test', async ({ page }) => {
  const { account, register } = accountForRun();
  const accountPage = new AccountPage(page);

  if (register) {
    await registerAccount(accountPage, account);
  }
  await test.step('Kiểm tra đăng nhập bằng tài khoản thử nghiệm', async () => {
    const response = await accountPage.login(account.username, account.password);
    expect(response.status(), 'HTTP đăng nhập').toBe(200);
    await expect(accountPage.profileLink).toBeVisible();
    await saveAccount(account);
  });
});
