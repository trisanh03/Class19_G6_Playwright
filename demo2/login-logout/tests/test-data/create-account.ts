import { Browser } from "@playwright/test";
import { config } from "../../config";
import { randomInt } from "crypto";

export type TestAccount = {
  account: string;
  password: string;
};

export async function registerNewAccount( browser: Browser): Promise<TestAccount> {
  const randomNum = randomInt(100000, 1000000);
  const account = `usr${randomNum}`;
  const password = "Password@123";

  const page = await browser.newPage();
  try {
    await page.goto(config.baseURL + "/login");
    await page.locator("#signUp").click();

    await page.locator('.sign-up-container input[name="taiKhoan"]').fill(account);
    await page.locator('.sign-up-container input[name="hoTen"]').fill("Nguyen Van Test");
    await page.locator('.sign-up-container input[name="matKhau"]').fill(password);
    await page.locator('.sign-up-container input[name="email"]').fill(`${account}@gmail.com`);
    await page.locator('.sign-up-container input[name="soDT"]').fill(`0901${randomNum}`);

    await page.locator('.sign-up-container button[type="submit"]').click();
    await page.locator(".swal-modal").waitFor({ state: "visible" });

    return { account, password };
  } finally {
    await page.close();
  }
}