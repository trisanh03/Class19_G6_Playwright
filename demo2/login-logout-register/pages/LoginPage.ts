import { Locator, Page } from "@playwright/test";
import { CommonPage } from "./CommonPage";
import { Logger } from "winston";
export class LoginPage extends CommonPage {
    urlPath: string = '/login';
    
  readonly authContainer: Locator;
  readonly accountInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly switchToRegisterButton: Locator;

      constructor(page: Page, logger: Logger) {
        super(page, logger);
        this.authContainer = page.locator("#container");
        this.accountInput = page.locator('form.formLoginUser input[name="taiKhoan"]');
        this.passwordInput = page.locator('form.formLoginUser input[name="matKhau"]');
        this.loginButton = page.locator('//button[@type="submit" and text()="Đăng nhập"]');
        this.switchToRegisterButton = page.locator("#signUp");
    }

    async enterAccount(account: string) {
        await this.accountInput.fill(account);
    }

    async enterPassword(password: string) {
        await this.passwordInput.fill(password);
    }

    async clickLogin() {
        await this.loginButton.click();
    }

    async login(account: string, password: string) {
    await this.enterAccount(account);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async clickSwitchToRegister() {
    this.logger.info("Click switch to Register button");
    await this.switchToRegisterButton.click();
  }
}
