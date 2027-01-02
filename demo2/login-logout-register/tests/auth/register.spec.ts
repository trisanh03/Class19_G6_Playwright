import type { Locator } from "@playwright/test";
import { test, expect } from "../../fixtures/custom-fixtures";
import * as allure from "allure-js-commons";
import type { RegisterField } from "../../pages/RegisterPage";
import { registerNewAccount, type TestAccount } from "../test-data/create-account";
import {
  DEFAULT_VALID_USER,
  EXPECTED_GROUP_OPTIONS,
  EMPTY_REGISTER_CASES,
  INVALID_REGISTER_CASES,
  createValidRegisterData,
} from "../test-data/register-data";


async function expectRegistrationNotSucceeded(dialogModal: Locator) {
  await expect(dialogModal.filter({ hasText: "Đăng kí thành công" })).toHaveCount(0);
}

test.describe("Register", () => {
  let existingUser: TestAccount;

  test.beforeAll(async ({ browser }) => {
    existingUser = await registerNewAccount(browser);
  });

  test.beforeEach(async ({ page, registerPage }) => {
    await allure.epic("Authentication");
    await allure.feature("Register");
    await allure.owner("QA Team");

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await registerPage.openRegisterForm();
  });

  test("REGISTER_01 - Kiểm tra UI và giá trị mặc định của trang Register", async ({ registerPage }) => {
    await expect(registerPage.authContainer).toHaveClass(/right-panel-active/);

    // Toàn bộ các trường hiển thị và mặc định để trống
    await expect(registerPage.accountInput).toBeVisible();
    await expect(registerPage.accountInput).toHaveValue("");

    await expect(registerPage.fullNameInput).toBeVisible();
    await expect(registerPage.fullNameInput).toHaveValue("");

    await expect(registerPage.passwordInput).toBeVisible();
    await expect(registerPage.passwordInput).toHaveValue("");
    await expect(registerPage.passwordInput).toHaveAttribute("type", "password");
    await registerPage.enterPassword(DEFAULT_VALID_USER.password);
    await expect(registerPage.passwordInput).toHaveAttribute("type", "password");

    await expect(registerPage.emailInput).toBeVisible();
    await expect(registerPage.emailInput).toHaveValue("");

    await expect(registerPage.phoneInput).toBeVisible();
    await expect(registerPage.phoneInput).toHaveValue("");

    // Mã nhóm mặc định GP01; nút Đăng ký và Đăng nhập đang hoạt động
    await expect(registerPage.groupSelect).toBeVisible();
    await expect(registerPage.groupSelect).toHaveValue(DEFAULT_VALID_USER.groupCode);

    await expect(registerPage.registerButton).toBeVisible();
    await expect(registerPage.registerButton).toBeEnabled();

    await expect(registerPage.switchToLoginButton).toBeVisible();
    await expect(registerPage.switchToLoginButton).toBeEnabled();
  });

  test("REGISTER_02 - Kiểm tra danh sách dropdown Mã nhóm (GP01 - GP10)", async ({ registerPage }) => {
    const options = await registerPage.getGroupOptions();
    expect(options).toEqual(EXPECTED_GROUP_OPTIONS);
    expect(options).not.toContain("");
  });

  test("REGISTER_03 - Đăng ký thành công với dữ liệu hợp lệ", async ({ registerPage, commonDialog }) => {
    const user = createValidRegisterData();

    await registerPage.fillRegisterForm(user);
    await registerPage.clickRegister();

    await expect(commonDialog.dialogModal).toBeVisible();
    const message = await commonDialog.getDialogMessage();
    expect(message).toContain("Đăng kí thành công");
  });

  // REGISTER_04 -> REGISTER_08
  for (const tc of EMPTY_REGISTER_CASES) {
    test(`${tc.tcId} - Đăng ký thất bại (${tc.label})`, async ({ registerPage, commonDialog }) => {
      const user = createValidRegisterData();
      user[tc.field] = "";

      await registerPage.fillRegisterForm(user);
      await registerPage.clickRegister();

      const errorLocator = registerPage.getErrorLocator(tc.field);
      await expect(errorLocator).toBeVisible();
      await expect(errorLocator).toContainText(tc.expectedMessage);
      await expectRegistrationNotSucceeded(commonDialog.dialogModal);
    });
  }

  test("REGISTER_09 - Báo lỗi khi để trống tất cả các trường bắt buộc", async ({ registerPage, commonDialog }) => {
    const requiredFields: RegisterField[] = [
      "account",
      "fullName",
      "password",
      "email",
      "phone",
    ];

    await registerPage.clickRegister();

    for (const field of requiredFields) {
      await expect
        .soft(registerPage.getErrorLocator(field), `Thiếu thông báo lỗi ở trường ${field}`)
        .toBeVisible();
    }
    await expectRegistrationNotSucceeded(commonDialog.dialogModal);
  });

  test("REGISTER_10 - Báo lỗi khi đăng ký trùng Tài khoản đã tồn tại", async ({ registerPage, commonDialog }) => {
    const user = createValidRegisterData();
    user.account = existingUser.account;

    await registerPage.fillRegisterForm(user);
    await registerPage.clickRegister();

    await expect(commonDialog.dialogModal).toBeVisible();
    const message = await commonDialog.getDialogMessage();
    expect(message).toMatch(/tài khoản|tồn tại/i);
    expect(message).not.toMatch(/thành công/i);
  });

  test("REGISTER_11 - Báo lỗi khi đăng ký trùng Email đã tồn tại", async ({ registerPage, commonDialog }) => {
    const user = createValidRegisterData();
    user.email = existingUser.email;

    await registerPage.fillRegisterForm(user);
    await registerPage.clickRegister();

    await expect(commonDialog.dialogModal).toBeVisible();
    const message = await commonDialog.getDialogMessage();
    expect(message).toMatch(/email|tồn tại/i);
    expect(message).not.toMatch(/thành công/i);
  });

  test("REGISTER_12 - Báo lỗi khi đăng ký trùng Số điện thoại đã tồn tại", async ({ registerPage, commonDialog}) => {
    const user = createValidRegisterData();
    user.phone = existingUser.phone;

    await registerPage.fillRegisterForm(user);
    await registerPage.clickRegister();

    await expect(commonDialog.dialogModal).toBeVisible();
    const message = await commonDialog.getDialogMessage();
    expect(message).toContain("Số điện thoại đã tồn tại");
  });

  // REGISTER_13 -> REGISTER_17 (24 bộ dữ liệu không hợp lệ)
  for (const tc of INVALID_REGISTER_CASES) {
    test(`${tc.tcId} - ${tc.label}`, async ({ registerPage, commonDialog }) => {
      const user = createValidRegisterData();
      user[tc.field] = tc.value;

      await registerPage.fillRegisterForm(user);
      await registerPage.clickRegister();

      const errorLocator = registerPage.getErrorLocator(tc.field);
      const nativeMessage =
        tc.field === "email"
          ? await registerPage.getEmailValidationMessage()
          : "";

      if (nativeMessage) {
        // Trường hợp trình duyệt chặn submit bằng HTML5 validation (<input type="email">)
        expect(nativeMessage.length).toBeGreaterThan(0);
      } else if (tc.expectedMessage) {
        await expect(errorLocator).toBeVisible();
        await expect(errorLocator).toContainText(tc.expectedMessage);
      } else {
        // Trường hợp trên sheet chỉ yêu cầu hiển thị cảnh báo (inline hoặc modal lỗi)
        await expect(errorLocator.or(commonDialog.dialogModal)).toBeVisible();
      }
      await expectRegistrationNotSucceeded(commonDialog.dialogModal);
    });
  }

  test("REGISTER_18 - Chuyển từ trang Register về trang Login", async ({ registerPage, loginPage }) => {
    await registerPage.clickSwitchToLogin();

    await expect(registerPage.authContainer).not.toHaveClass(/right-panel-active/);
    await expect(loginPage.accountInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test("REGISTER_19 - Xóa sạch thông tin đăng ký khi quay lại trang Register", async ({ registerPage }) => {
    const user = createValidRegisterData();
    await registerPage.fillRegisterForm(user);

    await registerPage.clickSwitchToLogin();
    await expect(registerPage.authContainer).not.toHaveClass(/right-panel-active/);

    await registerPage.switchToRegister();

    await expect.soft(registerPage.accountInput).toHaveValue("");
    await expect.soft(registerPage.fullNameInput).toHaveValue("");
    await expect.soft(registerPage.passwordInput).toHaveValue("");
    await expect.soft(registerPage.emailInput).toHaveValue("");
    await expect.soft(registerPage.phoneInput).toHaveValue("");
  });
});