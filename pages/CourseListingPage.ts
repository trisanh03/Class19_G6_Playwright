import { Locator, Page } from "@playwright/test";
import type { Logger } from "winston";

import { CommonPage } from "./CommonPage";

export class CourseListingPage extends CommonPage {
  readonly urlPath = "/khoahoc";
  readonly courseCards: Locator;
  readonly pagination: Locator;
  readonly previousPageButton: Locator;
  readonly nextPageButton: Locator;

  constructor(page: Page, logger: Logger) {
    super(page, logger);
    this.courseCards = page.locator('a[href^="/chitiet/"]');
    this.pagination = page.locator("ul.paginationPages");
    this.previousPageButton = this.pagination.getByRole("button", {
      name: "Previous page",
    });
    this.nextPageButton = this.pagination.getByRole("button", {
      name: "Next page",
    });
  }

  async open() {
    this.logger.info(`Opening course listing: ${this.urlPath}`);
    await this.page.goto(this.urlPath, { waitUntil: "domcontentloaded" });
    await this.page.getByRole("heading", { name: "Danh sách khóa học" }).waitFor();
    this.logger.info(`Course listing opened: ${this.urlPath}`);
  }

  async goToPage(pageNumber: number) {
    this.logger.info(`Navigate to course listing page ${pageNumber}`);
    await this.pagination
      .getByRole("button", { name: `Page ${pageNumber}`, exact: true })
      .click();
  }
}
