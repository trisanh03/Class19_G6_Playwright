import { Locator, Page } from "@playwright/test";
import type { Logger } from "winston";

export class CommonDialog {
  readonly dialogModal: Locator;
  readonly dialogMessage: Locator;

  constructor(
    page: Page,
    private readonly logger: Logger,
  ) {
    this.dialogModal = page.locator(".swal-modal");
    this.dialogMessage = page.locator(".swal-modal .swal-title");
  }

  async getDialogMessage(): Promise<string> {
    this.logger.info("Get dialog message");

    const message = await this.dialogMessage.innerText();

    this.logger.info(`Dialog message: ${message}`);

    return message;
  }
}