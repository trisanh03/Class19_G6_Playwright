import { test as base } from "@playwright/test";
import type { Logger } from "winston";
import fs from "fs";
import { createTestLogger } from "../utils/logger";
import { RegisterPage } from "../pages/RegisterPage";
import { LoginPage } from "../pages/LoginPage";
import { CommonDialog } from "../dialogs/CommonDialog";
import { HomePage } from "../pages/HomePage";
import { CourseListingPage } from "../pages/CourseListingPage";

type MyFixtures = {
  logger: Logger;
  registerPage: RegisterPage;
  loginPage: LoginPage;
  commonDialog: CommonDialog;
  homePage: HomePage;
  courseListingPage: CourseListingPage;
};

export const test = base.extend<MyFixtures>({
  logger: async ({ page }, use, testInfo) => {
    const { logger, logFile } = createTestLogger(testInfo);
    const logMainFrameNavigation = (frame: import("@playwright/test").Frame) => {
      if (frame === page.mainFrame()) {
        logger.info(`Trang đã chuyển đến: ${frame.url()}`);
      }
    };
    const logPageError = (error: Error) => {
      logger.error(`Lỗi JavaScript trên trang: ${error.stack || error.message}`);
    };

    page.on("framenavigated", logMainFrameNavigation);
    page.on("pageerror", logPageError);

    try {
      logger.info(`========== BẮT ĐẦU KIỂM THỬ: ${testInfo.title} ==========`);
      logger.info(
        `Mã kiểm thử: ${testInfo.testId} | Luồng chạy: ${testInfo.workerIndex}`,
      );

      await use(logger);
    } finally {
      const failed =
        testInfo.status === "failed" || testInfo.status === "timedOut";
      const statusLabels = {
        passed: "ĐẠT",
        failed: "THẤT BẠI",
        timedOut: "QUÁ THỜI GIAN",
        skipped: "BỎ QUA",
        interrupted: "BỊ GIÁN ĐOẠN",
      };

      const status = testInfo.status
        ? statusLabels[testInfo.status]
        : "CHƯA XÁC ĐỊNH";
      logger.info(`KẾT QUẢ KIỂM THỬ: ${status}`);
      logger.info(`Thời gian chạy: ${testInfo.duration} ms`);

      for (const error of testInfo.errors) {
        logger.error("Chi tiết lỗi kiểm thử:");
        logger.error(error.stack || error.message);
      }

      if (failed && !page.isClosed()) {
        try {
          const screenshot = await page.screenshot({
            fullPage: true,
          });

          await testInfo.attach("Failure Screenshot", {
            body: screenshot,
            contentType: "image/png",
          });

          logger.info("Đã đính kèm ảnh chụp lỗi vào báo cáo");
        } catch (error) {
          logger.error(
            `Không thể chụp màn hình lỗi: ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
        }
      }

      logger.info("KẾT THÚC KIỂM THỬ");
      page.off("framenavigated", logMainFrameNavigation);
      page.off("pageerror", logPageError);

      await new Promise<void>((resolve, reject) => {
        logger.once("finish", resolve);
        logger.once("error", reject);
        logger.end();
      });

      if (fs.existsSync(logFile)) {
        await testInfo.attach("Winston Log", {
          path: logFile,
          contentType: "text/plain",
        });
      }
    }
  },

  registerPage: async ({ page, logger }, use) => {
    await use(new RegisterPage(page, logger));
  },

  loginPage: async ({ page, logger }, use) => {
    await use(new LoginPage(page, logger));
  },

  commonDialog: async ({ page, logger }, use) => {
    await use(new CommonDialog(page, logger));
  },

  homePage: async ({ page, logger }, use) => {
    await use(new HomePage(page, logger));
  },

  courseListingPage: async ({ page, logger }, use) => {
    await use(new CourseListingPage(page, logger));
  },
});

export { expect } from "@playwright/test";
