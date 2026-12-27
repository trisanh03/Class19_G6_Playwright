import { Browser } from "@playwright/test";

export type TestAccount = {
  account: string;
  password: string;
};

export async function registerNewAccount( browser: Browser): Promise<TestAccount> {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  const account = `usr${randomNum}`;
  const password = "Password@123";

  const page = await browser.newPage();
  try {
    await page.goto("https://demo2.cybersoft.edu.vn/login");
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