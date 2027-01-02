import { test, expect } from "../../fixtures/custom-fixtures";
import * as allure from "allure-js-commons";
import { registerNewAccount, type TestAccount } from "../test-data/create-account";

test.describe("Logout", () => {
  let validUser: TestAccount;

  test.beforeAll(async ({ browser }) => {
    validUser = await registerNewAccount(browser);
  });

  test.beforeEach(async ({ page, loginPage }) => {
    await allure.epic("Authentication");
    await allure.feature("Logout");
    await allure.owner("QA Team");

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await loginPage.open();
    await loginPage.login(validUser.account, validUser.password);
    await expect(loginPage.topNavigationBar.userAvatar).toBeVisible();
  });

  test("LOGOUT_01 - Đăng xuất thành công từ avatar trên thanh header", async ({ loginPage }) => {
    await loginPage.topNavigationBar.clickLogout();

    await expect(loginPage.topNavigationBar.loginLink).toBeVisible();
    await expect(loginPage.topNavigationBar.userAvatar).not.toBeVisible();
  });

  test("LOGOUT_02 - Hiển thị nút Đăng xuất khi di chuột vào avatar", async ({ loginPage }) => {
    await loginPage.topNavigationBar.userAvatar.hover();

    await expect(loginPage.topNavigationBar.logoutButton).toBeVisible();
  });

  test("LOGOUT_03 - Nút Đăng xuất hiển thị trực tiếp trên header không cần hover", async ({ loginPage }) => {
    await expect(loginPage.topNavigationBar.logoutButton).toBeVisible();
  });

  test("LOGOUT_04 - Không thể truy cập trang yêu cầu đăng nhập sau khi đăng xuất", async ({ page, loginPage }) => {
    await loginPage.topNavigationBar.clickLogout();
    await expect(loginPage.topNavigationBar.loginLink).toBeVisible();

    await page.goto("/thongtincanhan", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);
  });

  test("LOGOUT_05 - Duy trì trạng thái đã đăng xuất sau khi tải lại trang", async ({ page, loginPage }) => {
    await loginPage.topNavigationBar.clickLogout();
    await expect(loginPage.topNavigationBar.loginLink).toBeVisible();

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(loginPage.topNavigationBar.loginLink).toBeVisible();
    await expect(loginPage.topNavigationBar.userAvatar).not.toBeVisible();
  });

  test("LOGOUT_06 - Có thể đăng nhập lại bình thường sau khi đăng xuất", async ({ loginPage }) => {
    await loginPage.topNavigationBar.clickLogout();
    await expect(loginPage.topNavigationBar.loginLink).toBeVisible();

    await loginPage.topNavigationBar.navigateToLoginPage();
    await loginPage.login(validUser.account, validUser.password);

    await expect(loginPage.topNavigationBar.userAvatar).toBeVisible();
  });
});