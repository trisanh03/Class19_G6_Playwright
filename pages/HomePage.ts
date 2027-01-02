import { Locator, Page } from "@playwright/test";
import type { Logger } from "winston";

import { CommonPage } from "./CommonPage";

export class HomePage extends CommonPage {
  readonly urlPath = "https://demo2.cybersoft.edu.vn/";
  readonly searchInput: Locator;

  constructor(page: Page, logger: Logger) {
    super(page, logger);
    this.searchInput = page.locator("input.searchForm");
  }

  async open() {
    this.logger.info(`BƯỚC: Mở trang chủ ${this.urlPath}`);
    await this.page.goto(this.urlPath, { waitUntil: "domcontentloaded" });
    this.logger.info(`Đã mở trang chủ: ${this.urlPath}`);
  }

  async searchCourses(keyword: string) {
    this.logger.info(`BƯỚC: Tìm khóa học với từ khóa "${keyword}"`);
    await this.searchInput.fill(keyword);
    await this.searchInput.press("Enter");
    await this.page.waitForURL("**/timkiem/**");
    this.logger.info(`Đã tải kết quả tìm kiếm: ${this.page.url()}`);
  }
}