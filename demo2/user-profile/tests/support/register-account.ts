import { expect, test } from '@playwright/test';
import type { Account, AccountPage } from '../../pages/account.page';
import data from '../data/profile.json';

export async function registerAccount(accountPage: AccountPage, account: Account) {
  await test.step('Đăng ký tài khoản QA qua giao diện', async () => {
    const response = await accountPage.register(account, data.registration.group);
    expect(response.status(), 'HTTP đăng ký tài khoản QA').toBe(200);
    await expect(accountPage.registrationNotice).toBeVisible();
  });
}
