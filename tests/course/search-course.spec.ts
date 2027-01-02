import { expect, test } from "../../fixtures/custom-fixtures";
import * as allure from "allure-js-commons";
import type { HomePage } from "../../pages/HomePage";

async function addSearchMetadata(story: string) {
  await allure.epic("Course");
  await allure.feature("Course Search");
  await allure.story(story);
  await allure.owner("QA Team");
}

async function searchFromHome(homePage: HomePage, keyword: string) {
  await homePage.open();
  await homePage.searchCourses(keyword);
}

test("Search displays all matching courses", async ({ homePage, page }) => {
  await addSearchMetadata("Search with multiple matches");

  await searchFromHome(homePage, "Lập trình web");

  await expect(page).toHaveURL(/\/timkiem\//);
  await expect(
    page.getByText("Kết quả tìm kiếm khóa học!!!", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Hiển thị 3 kết quả" }))
    .toBeVisible();
  await expect(page.getByRole("heading", { name: "Lập trình website" }))
    .toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web Django Python 6" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web ASP.NET 2" }),
  ).toBeVisible();
});

const singleResultSearches = [
  { keyword: "Django", course: "Lập Trình Web Django Python 6" },
  { keyword: "djan", course: "Lập Trình Web Django Python 6" },
  { keyword: " Django ", course: "Lập Trình Web Django Python 6" },
  { keyword: "ASP.NET", course: "Lập Trình Web ASP.NET 2" },
  { keyword: "website", course: "Lập trình website" },
];

for (const { keyword, course } of singleResultSearches) {
  test(`Search "${keyword}" returns the expected course`, async ({
    homePage,
    page,
  }) => {
    await addSearchMetadata("Search exact and partial keywords");

    await searchFromHome(homePage, keyword);

    await expect(page).toHaveURL(/\/timkiem\//);
    await expect(page.getByRole("heading", { name: "Hiển thị 1 kết quả" }))
      .toBeVisible();
    await expect(page.getByRole("heading", { name: course })).toBeVisible();
  });
}

test("Search displays multiple React courses", async ({ homePage, page }) => {
  await addSearchMetadata("Search with many matches");

  await searchFromHome(homePage, "React");

  await expect(page.getByRole("heading", { name: "Hiển thị 9 kết quả" }))
    .toBeVisible();
  await expect(page.locator('a[href^="/chitiet/"]')).toHaveCount(9);
  await expect(page.getByRole("heading", { name: "Java React1" })).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Lập trình di động đa nền tảng với React Native",
    }),
  ).toBeVisible();
});

test("Home page loads with the course search field", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Course search smoke test");

  await homePage.open();

  await expect(page).toHaveTitle("V learning");
  await expect(homePage.searchInput).toBeVisible();
  await expect(homePage.searchInput).toHaveAttribute("placeholder", "Tìm kiếm");
});

test("Submitting an empty search keeps the user on the home page", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Empty search validation");
  await homePage.open();

  await homePage.searchInput.fill("");
  await homePage.searchInput.press("Enter");

  await expect(page).toHaveURL(homePage.urlPath);
  await expect(page.getByRole("heading", { name: "Chào mừng" })).toBeVisible();
});

const additionalKeywordSearches = [
  { keyword: "DJANGO", resultCount: "Hiển thị 1 kết quả", course: "Lập Trình Web Django Python 6" },
  { keyword: "HTML", resultCount: "Hiển thị 1 kết quả", course: "khoa-hoc-html-css-co-ban" },
  { keyword: "Front End", resultCount: "Hiển thị 6 kết quả", course: "Front End căn bản f" },
];

for (const { keyword, resultCount, course } of additionalKeywordSearches) {
  test(`Search "${keyword}" returns matching courses`, async ({
    homePage,
    page,
  }) => {
    await addSearchMetadata("Search by course keyword");

    await searchFromHome(homePage, keyword);

    await expect(page.getByRole("heading", { name: resultCount })).toBeVisible();
    await expect(page.getByRole("heading", { name: course })).toBeVisible();
  });
}

test("Search safely handles symbols with no matching courses", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Search with special characters");

  await searchFromHome(homePage, "@#$%^&*");

  await expect(page).toHaveURL(/\/timkiem\//);
  await expect(page.getByRole("heading", { name: "Hiển thị 0 kết quả" }))
    .toBeVisible();
});

test("Search handles special characters in course names", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Search with encoded special characters");

  await searchFromHome(homePage, "C++");

  await expect(page).toHaveURL(/\/timkiem\/C\+\+$/);
  await expect(
    page.getByRole("heading", { name: "C++3333gaggggffgsdfg" }),
  ).toBeVisible();
});

test("A search results URL can be opened directly", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Open search results directly");

  await page.goto(`${homePage.urlPath}timkiem/Django`, {
    waitUntil: "domcontentloaded",
  });

  await expect(page.getByRole("heading", { name: "Hiển thị 1 kết quả" }))
    .toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web Django Python 6" }),
  ).toBeVisible();
});

test("A new search replaces the previous search results", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Search again with another keyword");

  await searchFromHome(homePage, "Django");
  await homePage.searchCourses("ASP.NET");

  await expect(page).toHaveURL(/\/timkiem\/ASP\.NET$/);
  await expect(page.getByRole("heading", { name: "Hiển thị 1 kết quả" }))
    .toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web ASP.NET 2" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web Django Python 6" }),
  ).toHaveCount(0);
});

test("Repeating the same search does not duplicate course results", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Repeat the same search");

  await searchFromHome(homePage, "Django");
  await homePage.searchCourses("Django");

  await expect(page.getByRole("heading", { name: "Hiển thị 1 kết quả" }))
    .toBeVisible();
  await expect(page.locator('a[href^="/chitiet/"]')).toHaveCount(1);
});

test("Search shows no courses when there are no matches", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Search with no matches");

  await searchFromHome(homePage, "zz-no-matching-course-zz");

  await expect(page).toHaveURL(/\/timkiem\//);
  await expect(page.getByRole("heading", { name: "Hiển thị 0 kết quả" }))
    .toBeVisible();
});

test("Search results remain available after reload", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Reload search results");

  await searchFromHome(homePage, "Django");
  await page.reload({ waitUntil: "domcontentloaded" });

  await expect(
    page.getByRole("heading", { name: "Lập Trình Web Django Python 6" }),
  ).toBeVisible();
});

test("Course details can be opened from search results", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Open a course from search results");

  await searchFromHome(homePage, "Django");
  await page.getByRole("link", { name: "Xem chi tiết" }).click();

  await expect(page).toHaveURL(/\/chitiet\/ITEC210111$/);
  await expect(
    page.getByRole("heading", { name: "Lập Trình Web Django Python 6" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Những gì bạn sẽ học" }))
    .toBeVisible();
  await expect(page.getByRole("heading", { name: "Nội dung khóa học" }))
    .toBeVisible();
});

test("Browser back returns to the home page after searching", async ({
  homePage,
  page,
}) => {
  await addSearchMetadata("Return to home from search results");

  await searchFromHome(homePage, "Django");
  await page.goBack();

  await expect(page).toHaveURL(homePage.urlPath);
  await expect(page.getByRole("heading", { name: "Chào mừng" })).toBeVisible();
});
