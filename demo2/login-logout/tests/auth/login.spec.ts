import { test, expect } from "../../fixtures/custom-fixtures";
import * as allure from "allure-js-commons";
import { registerNewAccount, type TestAccount } from "../test-data/create-account";
import { INVALID_LOGIN_CASES, EMPTY_LOGIN_CASES } from "../test-data/login-data";

test.describe("Login", () => {
  let validUser: TestAccount;

  test.beforeAll(async ({ browser }) => {
    validUser = await registerNewAccount(browser);
  });

  test.beforeEach(async ({ page, loginPage }) => {
  await allure.epic("Authentication");
  await allure.feature("Login");
  await allure.owner("QA Team");

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await loginPage.open();
});

  test("LOGIN_01 - Đăng nhập thành công với tài khoản hợp lệ", async ({ loginPage }) => {
    await loginPage.login(validUser.account, validUser.password);

    await expect(loginPage.topNavigationBar.userAvatar).toBeVisible();
  });

  // Data-driven: LOGIN_02, LOGIN_03, LOGIN_07, LOGIN_08
  for (const tc of INVALID_LOGIN_CASES) {
    test(`${tc.tcId} - Đăng nhập thất bại (${tc.label})`, async ({ loginPage, commonDialog }) => {
      const account = tc.account ?? validUser.account;
      const password = tc.password ?? validUser.password;

      await loginPage.login(account, password);

      await expect(commonDialog.dialogModal).toBeVisible();
      await expect(loginPage.topNavigationBar.userAvatar).not.toBeVisible();
    });
  }

  // Data-driven: LOGIN_04, LOGIN_05, LOGIN_06
  for (const tc of EMPTY_LOGIN_CASES) {
    test(`${tc.tcId} - Đăng nhập thất bại (${tc.label})`, async ({ page,loginPage }) => {
      const account = tc.account ?? validUser.account;
      const password = tc.password ?? validUser.password;

      await loginPage.login(account, password);

      await expect(page).toHaveURL(/\/login/);
      await expect(loginPage.topNavigationBar.userAvatar).not.toBeVisible();
    });
  }

  test("LOGIN_09 - Kiểm tra hỗ trợ tự động điền thông tin đăng nhập (Autofill)", async ({ loginPage }) => {
    await expect(loginPage.accountInput).not.toHaveAttribute( "autocomplete", "off" );
    await expect(loginPage.passwordInput).not.toHaveAttribute( "autocomplete", "off" );
  });

  test("LOGIN_10 - Kiểm tra hành vi nút Đăng nhập khi dữ liệu không hợp lệ", async ({ page, loginPage, commonDialog }) => {
    await expect(loginPage.loginButton).toBeEnabled();
    await loginPage.login("invalid_user_000", "wrong_pass");

    await expect(commonDialog.dialogModal).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("LOGIN_11 - Đăng nhập khi thay đổi chữ hoa / chữ thường ở Tài khoản", async ({ loginPage, commonDialog }) => {
    await loginPage.login(validUser.account.toUpperCase(), validUser.password);

    await expect(commonDialog.dialogModal).toBeVisible();
    await expect(loginPage.topNavigationBar.userAvatar).not.toBeVisible();
  });

  test("LOGIN_12 - Chuyển từ form Đăng nhập sang form Đăng ký", async ({ loginPage }) => {
    await loginPage.clickSwitchToRegister();

    await expect(loginPage.authContainer).toHaveClass(/right-panel-active/);
  });

  test("LOGIN_13 - Kiểm tra hiển thị UI trang Đăng nhập", async ({ loginPage }) => {
    await expect(loginPage.accountInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.switchToRegisterButton).toBeVisible();
  });

  test("LOGIN_14 - Gửi form Đăng nhập bằng phím Enter", async ({ loginPage }) => {
    await loginPage.enterAccount(validUser.account);
    await loginPage.enterPassword(validUser.password);
    await loginPage.passwordInput.press("Enter");

    await expect(loginPage.topNavigationBar.userAvatar).toBeVisible();
  });

  test("LOGIN_15 - Duy trì trạng thái đăng nhập sau khi tải lại trang", async ({ page, loginPage }) => {
    await loginPage.login(validUser.account, validUser.password);
    await expect(loginPage.topNavigationBar.userAvatar).toBeVisible();

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(loginPage.topNavigationBar.userAvatar).toBeVisible();
  });
});