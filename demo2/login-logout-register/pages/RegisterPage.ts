import { Locator, Page } from "@playwright/test";
import type { Logger } from "winston";
import { CommonPage } from "./CommonPage";


export interface RegisterData {
  account: string;
  fullName: string;
  password: string;
  email: string;
  phone: string;
  groupCode?: string;
}

export type RegisterField = "account" | "fullName" | "password" | "email" | "phone";


export class RegisterPage extends CommonPage {
  urlPath: string = "/login";

  readonly authContainer: Locator;
  readonly switchToRegisterButton: Locator;
  readonly switchToLoginButton: Locator;

  readonly accountInput: Locator;
  readonly fullNameInput: Locator;
  readonly passwordInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly groupSelect: Locator;
  readonly registerButton: Locator;

  readonly fieldErrorLocators: Record<RegisterField, Locator>;

  constructor(page: Page, logger: Logger) {
    super(page, logger);

    this.authContainer = page.locator("#container");
    this.switchToRegisterButton = page.locator("#signUp");
    this.switchToLoginButton = page.locator("#signIn");

    this.accountInput = page.locator('.sign-up-container input[name="taiKhoan"]');
    this.fullNameInput = page.locator('.sign-up-container input[name="hoTen"]');
    this.passwordInput = page.locator('.sign-up-container input[name="matKhau"]');
    this.emailInput = page.locator('.sign-up-container input[name="email"]');
    this.phoneInput = page.locator('.sign-up-container input[name="soDT"]');
    this.groupSelect = page.locator(".sign-up-container").getByRole("combobox");
    this.registerButton = page.locator('.sign-up-container button[type="submit"]');

    this.fieldErrorLocators = {
      account: page.locator('.sign-up-container input[name="taiKhoan"] + div.errorMessage'),
      fullName: page.locator('.sign-up-container input[name="hoTen"] + div.errorMessage'),
      password: page.locator('.sign-up-container input[name="matKhau"] + div.errorMessage'),
      email: page.locator('.sign-up-container input[name="email"] + div.errorMessage'),
      phone: page.locator('.sign-up-container input[name="soDT"] + div.errorMessage'),
    };
  }


  async openRegisterForm() {
    await this.open();
    await this.switchToRegister();
  }

  async switchToRegister() {
    this.logger.info("Click switch to Register button");
    await this.switchToRegisterButton.click();
    await this.page.locator("#container.right-panel-active").waitFor({ state: "visible" });
  }

  async clickSwitchToLogin() {
    this.logger.info("Click switch to Login button");
    await this.switchToLoginButton.click();
  }

  async enterAccount(account: string) {
    this.logger.info("Enter account");
    await this.accountInput.fill(account);
  }

  async enterFullName(fullName: string) {
    this.logger.info("Enter full name");
    await this.fullNameInput.fill(fullName);
  }

  async enterPassword(password: string) {
    this.logger.info("Enter password");
    await this.passwordInput.fill(password);
  }

  async enterEmail(email: string) {
    this.logger.info("Enter email");
    await this.emailInput.fill(email);
  }

  async enterPhone(phone: string){
    this.logger.info("Enter phone");
    await this.phoneInput.fill(phone);
  }

  async selectGroup(groupCode: string) {
    this.logger.info(`Select group: ${groupCode}`);
    await this.groupSelect.selectOption(groupCode);
  }

  async fillRegisterForm(data: RegisterData){
    await this.enterAccount(data.account);
    await this.enterFullName(data.fullName);
    await this.enterPassword(data.password);
    await this.enterEmail(data.email);
    await this.enterPhone(data.phone);

    if (data.groupCode) {
      await this.selectGroup(data.groupCode);
    }
  }

  async clickRegister(){
    this.logger.info("Click Register button");
    await this.registerButton.click();
  }

  async getGroupOptions() {
    this.logger.info("Get all options in Group dropdown");
    const texts = await this.groupSelect.locator("option").allTextContents();
    return texts.map((t) => t.trim());
  }

  getErrorLocator(field: RegisterField) {
    return this.fieldErrorLocators[field];
  }

  async getEmailValidationMessage() {
    return this.emailInput.evaluate(
      (el) => (el as HTMLInputElement).validationMessage
    );
  }
}