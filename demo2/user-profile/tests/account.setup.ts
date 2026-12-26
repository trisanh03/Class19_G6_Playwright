import { expect, test } from '@playwright/test';
import { AccountPage } from '../pages/account.page';
import { accountForRun, saveAccount } from './support/account-data';

test('Chuẩn bị tài khoản học viên GP01 cho bộ test', async ({ page }) => {
  const { account, register } = accountForRun();
  const accountPage = new AccountPage(page);

  if (register) {
    await test.step('Đăng ký một tài khoản thử nghiệm qua giao diện', async () => {
      const response = await accountPage.register(account);
      expect(response.status(), 'HTTP đăng ký tài khoản').toBe(200);
      await expect(accountPage.registrationNotice).toBeVisible();
    });
  }
  await test.step('Kiểm tra đăng nhập bằng tài khoản thử nghiệm', async () => {
    const response = await accountPage.login(account.username, account.password);
    expect(response.status(), 'HTTP đăng nhập').toBe(200);
    await expect(accountPage.profileLink).toBeVisible();
    await saveAccount(account);
  });
});
