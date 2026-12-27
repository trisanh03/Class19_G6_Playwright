import { Locator, Page } from "@playwright/test";

 export class TopNavigationBar {
    readonly loginLink: Locator;
    readonly userAvatar: Locator;
    readonly logoutButton: Locator;

    constructor(page: Page) {
        this.loginLink = page.locator('//div[@class="showIconHeader"]//button[a[text()="Đăng nhập"]]');
        this.userAvatar = page.locator('//div[@class="headerAvatar"]//img[@class="avatar"]');
        this.logoutButton = page.locator('//div[@class="headerAvatar"]//span[@class="logout"]/a');
    }

    async navigateToLoginPage() {
        await this.loginLink.click();
    }

    async clickLogout() {
        await this.userAvatar.hover();
        await this.logoutButton.click();
    }
}