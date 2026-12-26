import { expect, test } from '@playwright/test';
import { AccountPage } from '../pages/account.page';
import { ProfilePage } from '../pages/profile.page';
import { loadAccount } from './support/account-data';

test('USER-PROFILE-03 @smoke Chặn truy cập hồ sơ sau khi đăng xuất', async ({ page }) => {
  const profile = new ProfilePage(page);
  const accountPage = new AccountPage(page);
  const account = await loadAccount();

  await test.step('Đăng nhập và xác nhận đã vào đúng hồ sơ', async () => {
    const response = await accountPage.login(account.username, account.password);
    expect(response.status(), 'HTTP đăng nhập').toBe(200);
    await accountPage.openProfile();
    await expect(profile.value('username')).toHaveText(account.username);
  });

  const navigation = await test.step('Đăng xuất và mở lại URL hồ sơ', async () => {
    await accountPage.logout();
    await expect(accountPage.signInLink).toBeVisible();
    return profile.open(ProfilePage.path);
  });

  const status = navigation?.status();
  let finalPath = new URL(page.url()).pathname;
  const accessDenied = page.getByText(
    /bạn chưa đăng nhập|vui lòng đăng nhập|không có quyền truy cập|access denied|unauthorized/i,
  ).first();

  await test.step('Kiểm tra dấu hiệu từ chối hoặc điều hướng công khai', async () => {
    await expect.soft.poll(async () => {
      finalPath = new URL(page.url()).pathname;
      const publicRoute = ['/', '/trangchu', '/login'].includes(finalPath);
      const publicView = accountPage.signInLink.or(accountPage.loginForm).first();
      return status === 401 || status === 403 || await accessDenied.isVisible()
        || (publicRoute && await publicView.isVisible());
    }, {
      message: 'Cần có HTTP 401/403, thông báo từ chối hoặc trang công khai có lối vào đăng nhập.',
    }).toBe(true);

    test.info().annotations.push({
      type: 'Quan sát',
      description: 'HTTP ' + (status ?? 'không có phản hồi') + ' tại ' + finalPath,
    });
  });

  await test.step('Kiểm tra trang khách không hiển thị dữ liệu của tài khoản', async () => {
    await expect(page.getByText(account.username, { exact: true })).toBeHidden();
    await expect(page.getByText(account.email, { exact: true })).toBeHidden();
    await expect(profile.details.getByRole('button', { name: 'Cập nhật', exact: true })).toBeHidden();
  });
});
