import { expect } from '@playwright/test';
import { AccountPage, type Account, type ProfileDetails } from '../pages/account.page';
import { ProfilePage } from '../pages/profile.page';
import data from './data/profile.json';
import { generatedPassword } from './support/account-data';

import { test } from './support/profile-fixtures';

async function expectDetails(profile: ProfilePage, details: ProfileDetails) {
  await expect(profile.value('fullName')).toHaveText(details.fullName);
  await expect(profile.value('email')).toHaveText(details.email);
  await expect(profile.value('phone')).toHaveText(details.phone);
}

async function restoreProfile(profile: ProfilePage, account: Account) {
  await profile.open(ProfilePage.path);
  await expect(profile.value('username')).toHaveText(account.username);
  await profile.edit();
  await profile.fill(account, account.password);
  const response = await profile.submitUpdate();
  expect(response.status(), 'HTTP khôi phục tài khoản thử nghiệm').toBe(200);
  await expect(profile.success).toBeVisible();
  await expectDetails(profile, account);
}

test('USER-PROFILE-01 @smoke Hiển thị đúng dữ liệu hồ sơ đã đăng ký', async ({ account, accountPage, profile }) => {
  await test.step('Vào trang thông tin cá nhân', () => accountPage.openProfile());
  await test.step('Đối chiếu tài khoản, họ tên, email và số điện thoại', async () => {
    await expect(profile.heading).toBeVisible();
    await expect(profile.value('username')).toHaveText(account.username);
    await expectDetails(profile, account);
  });
});

test('USER-PROFILE-02 @smoke Người đã đăng nhập mở được hồ sơ từ thanh điều hướng', async ({ account, accountPage, profile, page }) => {
  await test.step('Nhấn hồ sơ trên thanh điều hướng', () => accountPage.openProfile());
  await test.step('Kiểm tra URL, tiêu đề và nội dung hồ sơ', async () => {
    await expect(page).toHaveURL(url => url.pathname === ProfilePage.path);
    await expect(profile.heading).toBeVisible();
    await expect(profile.value('username')).toHaveText(account.username);
  });
});

for (const scenario of data.updates) {
  const title = scenario.title ?? (scenario.reload
    ? 'Thông tin đã lưu còn nguyên sau khi tải lại'
    : 'Lưu họ tên và số điện thoại hợp lệ');
  test(scenario.id + ' ' + title, async ({ account, accountPage, profile }) => {
    const updated = scenario.emailOnly
      ? { ...account, email: account.username + '-update@' + data.registration.emailDomain }
      : { ...account, fullName: scenario.fullName ?? account.fullName, phone: scenario.phone ?? account.phone };
    let saved = false;
    try {
      await test.step('Điền và lưu thông tin hợp lệ', async () => {
        await accountPage.openProfile();
        await expect(profile.value('username')).toHaveText(account.username);
        await profile.edit();
        await profile.fill(updated, account.password);
        const response = await profile.submitUpdate();
        saved = response.ok();
        expect(response.status(), 'HTTP cập nhật hồ sơ').toBe(200);
        await expect(profile.success).toBeVisible();
      });
      if (scenario.reload) {
        await test.step('Tải lại trang hồ sơ', () => profile.reload());
      }
      await test.step('Đối chiếu thông tin mới trên hồ sơ', () => expectDetails(profile, updated));
    } finally {
      if (saved) {
        await test.step('Khôi phục thông tin ban đầu', () => restoreProfile(profile, account));
      }
    }
  });
}

for (const scenario of data.invalidProfile) {
  test(scenario.id + ' ' + scenario.title, async ({ account, accountPage, profile }) => {
    await test.step('Hoàn thành biểu mẫu với một trường không hợp lệ', async () => {
      await accountPage.openProfile();
      await expect(profile.value('username')).toHaveText(account.username);
      await profile.edit();
      await profile.fill(account, account.password);
      const field = scenario.field as keyof ProfileDetails;
      await profile.input(field).fill(scenario.value);
      await profile.save.click();
    });
    await test.step('Kiểm tra thông báo của trường', async () => {
      await expect(profile.editor.getByText(scenario.message, { exact: true })).toBeVisible();
    });
    await test.step('Mở lại hồ sơ và đối chiếu giá trị gốc', async () => {
      await profile.reload();
      await expectDetails(profile, account);
    });
  });
}

for (const scenario of data.passwordChanges) {
  test(scenario.id + ' ' + scenario.title, async ({ account, accountPage, profile }) => {
    const password = generatedPassword(scenario.special);
    let saved = false;
    try {
      await test.step('Lưu mật khẩu mới cho tài khoản thử nghiệm', async () => {
        await accountPage.openProfile();
        await expect(profile.value('username')).toHaveText(account.username);
        await profile.edit();
        await profile.fill(account, password);
        const response = await profile.submitUpdate();
        saved = response.ok();
        expect(response.status(), 'HTTP lưu mật khẩu mới').toBe(200);
        await expect(profile.success).toBeVisible();
      });
      if (scenario.verifyLogin) {
        await test.step('Đăng xuất rồi đăng nhập lại bằng mật khẩu mới', async () => {
          await accountPage.open('/trangchu');
          await accountPage.openProfile();
          await expect(profile.value('username')).toHaveText(account.username);
          await accountPage.logout();
          await expect(accountPage.signInLink).toBeVisible();
          const response = await accountPage.login(account.username, password);
          expect(response.status(), 'HTTP đăng nhập bằng mật khẩu mới').toBe(200);
          await expect(accountPage.profileLink).toBeVisible();
          await accountPage.openProfile();
          await expect(profile.value('username')).toHaveText(account.username);
        });
      }

    } finally {
      if (saved) {
        await test.step('Khôi phục mật khẩu ban đầu', () => restoreProfile(profile, account));
      }
    }
  });
}

for (const scenario of data.invalidPasswords) {
  const annotation = scenario.bug ? [{ type: 'bug', description: scenario.bug }] : [];
  test(scenario.id + ' ' + scenario.title, { annotation }, async ({ account, accountPage, profile, browser, baseURL }) => {
    await test.step('Gửi biểu mẫu với mật khẩu không hợp lệ', async () => {
      await accountPage.openProfile();
      await expect(profile.value('username')).toHaveText(account.username);
      await profile.edit();
      await profile.fill(account, scenario.value);
      await profile.save.click();
    });
    await test.step('Đối chiếu thông báo xác thực mật khẩu', async () => {
      await expect.soft(profile.editor.getByText(scenario.message, { exact: true })).toBeVisible();
    });
    await test.step('Xác nhận mật khẩu ban đầu vẫn đăng nhập được', async () => {
      const context = await browser.newContext({ baseURL });
      try {
        const signInPage = new AccountPage(await context.newPage());
        const response = await signInPage.login(account.username, account.password);
        expect(response.status(), 'HTTP đăng nhập bằng mật khẩu ban đầu').toBe(200);
        await expect(signInPage.profileLink).toBeVisible();
      } finally {
        await context.close();
      }

    });
  });
}

test('USER-PASSWORD-06 Biểu mẫu yêu cầu mật khẩu hiện tại', {
  annotation: { type: 'bug', description: 'BUG-PASSWORD-02' },
}, async ({ account, accountPage, profile }) => {
  await test.step('Mở biểu mẫu chỉnh sửa hồ sơ', async () => {
    await accountPage.openProfile();
    await expect(profile.value('username')).toHaveText(account.username);
    await profile.edit();
  });
  await test.step('Kiểm tra trường mật khẩu hiện tại', async () => {
    await expect(profile.currentPassword, 'Biểu mẫu cần có trường Mật khẩu hiện tại').toBeVisible();
    await expect(profile.currentPassword).toBeEditable();
  });
});

for (const scenario of data.currentPasswordChecks) {
  test(scenario.id + ' ' + scenario.title, {
    annotation: scenario.bug ? { type: 'bug', description: scenario.bug } : [],
  }, async ({ account, accountPage, profile }) => {
    await test.step('Mở biểu mẫu chỉnh sửa hồ sơ', async () => {
      await accountPage.openProfile();
      await expect(profile.value('username')).toHaveText(account.username);
      await profile.edit();
      await expect(profile.input('password')).toBeVisible();
    });

    test.skip(!(await profile.currentPassword.isVisible()), 'Demo2 thiếu trường Mật khẩu hiện tại (BUG-PASSWORD-02).');

    await test.step('Nhập mật khẩu theo dữ liệu kiểm thử và lưu', async () => {
      const current = scenario.samePassword ? account.password : generatedPassword();
      const next = scenario.samePassword ? account.password : generatedPassword();
      await profile.fill(account, next);
      await profile.currentPassword.fill(current);
      await profile.save.click();
    });
    await test.step('Kiểm tra thông báo xác thực', async () => {
      await expect(profile.editor.getByText(new RegExp(scenario.message, 'i'))).toBeVisible();
    });
  });
}
