import { Locator, Page } from "@playwright/test";
import type { Logger } from "winston";

export class CommonDialog {
  readonly dialogMessage: Locator;

  constructor(
    page: Page,
    private readonly logger: Logger,
  ) {
    this.dialogMessage = page.locator("#swal2-title");
  }

  async getDialogMessage(): Promise<string> {
    this.logger.info("Đang lấy nội dung hộp thoại");

    const message = await this.dialogMessage.innerText();

    this.logger.info(`Nội dung hộp thoại: ${message}`);

    return message;
  }
}
