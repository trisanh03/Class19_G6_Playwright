import { Browser } from "@playwright/test";
import { config } from "../../config";
import { createValidRegisterData } from "./register-data";

export type TestAccount = {
  account: string;
  password: string;
  email: string;
  phone: string;
};

export async function registerNewAccount(browser: Browser) {
  const user = createValidRegisterData();

  const page = await browser.newPage();
  try {
    await page.goto(config.baseURL + "/login");
    await page.locator("#signUp").click();

    await page.locator('.sign-up-container input[name="taiKhoan"]').fill(user.account);
    await page.locator('.sign-up-container input[name="hoTen"]').fill(user.fullName);
    await page.locator('.sign-up-container input[name="matKhau"]').fill(user.password);
    await page.locator('.sign-up-container input[name="email"]').fill(user.email);
    await page.locator('.sign-up-container input[name="soDT"]').fill(user.phone);

    await page.locator('.sign-up-container button[type="submit"]').click();
    await page.locator(".swal-modal").waitFor({ state: "visible", timeout: 30_000 });

    return {
      account: user.account,
      password: user.password,
      email: user.email,
      phone: user.phone,
    };
  } finally {
    await page.close();
  }
}