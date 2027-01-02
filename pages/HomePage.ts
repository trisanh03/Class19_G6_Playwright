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
    this.logger.info(`Opening URL: ${this.urlPath}`);
    await this.page.goto(this.urlPath, { waitUntil: "domcontentloaded" });
    this.logger.info(`Navigation completed: ${this.urlPath}`);
  }

  async searchCourses(keyword: string) {
    this.logger.info(`Search courses: ${keyword}`);
    await this.searchInput.fill(keyword);
    await this.searchInput.press("Enter");
    await this.page.waitForURL("**/timkiem/**");
  }
}