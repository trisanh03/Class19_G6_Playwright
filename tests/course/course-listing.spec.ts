import { expect, test } from "../../fixtures/custom-fixtures";
import * as allure from "allure-js-commons";

async function addListingMetadata(story: string) {
  await allure.epic("Course");
  await allure.feature("Course Listing");
  await allure.story(story);
  await allure.owner("QA Team");
}

test("Course listing shows course cards and pagination", async ({
  courseListingPage,
  page,
}) => {
  await addListingMetadata("View course listing");

  await courseListingPage.open();

  await expect(page).toHaveURL(/\/khoahoc$/);
  await expect(page).toHaveTitle("V learning");
  await expect(
    page.getByRole("heading", { name: "Khóa học", exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Danh sách khóa học" }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);
  await expect(courseListingPage.courseCards.first()).toBeVisible();
  await expect(courseListingPage.pagination).toBeVisible();
  await expect(
    courseListingPage.pagination.getByRole("button", {
      name: "Page 1 is your current page",
    }),
  ).toBeVisible();
});

test("Course listing can be opened from the main navigation", async ({
  homePage,
  courseListingPage,
  page,
}) => {
  await addListingMetadata("Navigate to course listing");

  await homePage.open();
  await page.locator('a[href="/khoahoc"]').first().click();

  await expect(page).toHaveURL(/\/khoahoc$/);
  await expect(
    page.getByRole("heading", { name: "Danh sách khóa học" }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);
});

test("Course cards open their detail page", async ({
  courseListingPage,
  page,
}) => {
  await addListingMetadata("Open course details from listing");

  await courseListingPage.open();
  await courseListingPage.courseCards.nth(1).click();

  await expect(page).toHaveURL(/\/chitiet\//);
  await expect(
    page.getByRole("heading", { name: "Thông tin khóa học" }),
  ).toBeVisible();
});

test("Pagination loads a different set of courses on page two", async ({
  courseListingPage,
  page,
}) => {
  await addListingMetadata("Move to the next listing page");

  await courseListingPage.open();
  await expect(courseListingPage.courseCards).toHaveCount(12);
  const firstPageCourse = await courseListingPage.courseCards
    .first()
    .getAttribute("href");

  await courseListingPage.goToPage(2);

  await expect(
    courseListingPage.pagination.getByRole("button", {
      name: "Page 2 is your current page",
    }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);
  await expect
    .poll(() => courseListingPage.courseCards.first().getAttribute("href"))
    .not.toBe(firstPageCourse);
  await expect(page).toHaveURL(/\/khoahoc$/);
});

test("Pagination returns to page one", async ({ courseListingPage }) => {
  await addListingMetadata("Return to the first listing page");

  await courseListingPage.open();
  await courseListingPage.goToPage(2);
  await expect(
    courseListingPage.pagination.getByRole("button", {
      name: "Page 2 is your current page",
    }),
  ).toBeVisible();

  await courseListingPage.goToPage(1);

  await expect(
    courseListingPage.pagination.getByRole("button", {
      name: "Page 1 is your current page",
    }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);
});

test("Pagination disables previous and enables next on the first page", async ({
  courseListingPage,
}) => {
  await addListingMetadata("Validate first-page pagination controls");

  await courseListingPage.open();

  await expect(courseListingPage.previousPageButton).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(courseListingPage.nextPageButton).toHaveAttribute(
    "aria-disabled",
    "false",
  );
});

test("Next and previous controls navigate between listing pages", async ({
  courseListingPage,
}) => {
  await addListingMetadata("Navigate with previous and next controls");

  await courseListingPage.open();
  const firstPageCourse = await courseListingPage.courseCards
    .first()
    .getAttribute("href");

  await courseListingPage.nextPageButton.click();

  await expect(
    courseListingPage.pagination.getByRole("button", {
      name: "Page 2 is your current page",
    }),
  ).toBeVisible();
  await expect(courseListingPage.previousPageButton).toHaveAttribute(
    "aria-disabled",
    "false",
  );
  await expect
    .poll(() => courseListingPage.courseCards.first().getAttribute("href"))
    .not.toBe(firstPageCourse);

  await courseListingPage.previousPageButton.click();

  await expect(
    courseListingPage.pagination.getByRole("button", {
      name: "Page 1 is your current page",
    }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);
});

test("Course listing can be opened directly and reloaded", async ({
  courseListingPage,
  page,
}) => {
  await addListingMetadata("Open and reload course listing directly");

  await page.goto(`${courseListingPage.urlPath}`, {
    waitUntil: "domcontentloaded",
  });
  await expect(
    page.getByRole("heading", { name: "Danh sách khóa học" }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);

  await page.reload({ waitUntil: "domcontentloaded" });

  await expect(
    page.getByRole("heading", { name: "Danh sách khóa học" }),
  ).toBeVisible();
  await expect(courseListingPage.courseCards).toHaveCount(12);
});

test("Course search is available from the listing page", async ({
  courseListingPage,
  page,
}) => {
  await addListingMetadata("Search courses from listing page");

  await courseListingPage.open();
  const searchInput = page.locator("input.searchForm").first();
  await searchInput.fill("Django");
  await searchInput.press("Enter");

  await expect(page).toHaveURL(/\/timkiem\/Django$/);
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web Django Python 6" }),
  ).toBeVisible();
});

test("Course listing displays its summary sections", async ({
  courseListingPage,
  page,
}) => {
  await addListingMetadata("View course listing summary");

  await courseListingPage.open();

  for (const section of [
    "Chương trình học",
    "Nhà sáng tạo",
    "Nhà thiết kế",
    "Bài giảng",
    "Video",
    "Lĩnh vực",
  ]) {
    await expect(page.getByRole("heading", { name: section })).toBeVisible();
  }
});
