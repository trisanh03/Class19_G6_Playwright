import { expect, test } from '@playwright/test';
import { PublicContentPage } from '../pages/public-content.page';
import data from './data/public-content.json';

const publicTest = test.extend<{ content: PublicContentPage }>({
  content: async ({ page }, use) => {
    await use(new PublicContentPage(page));
  },
});

publicTest('DEMO2-BLOG-01 Mở Blog từ thanh điều hướng', async ({ page, content }) => {
  await test.step('Bấm Blog từ trang chủ', () => content.openFromHome(data.blog.link));
  await test.step('Xác nhận URL và tiêu đề Blog', async () => {
    await expect(page).toHaveURL(data.blog.path);
    await expect(content.blog.getByRole('heading', { name: data.blog.heading, exact: true })).toBeVisible();
  });
});

publicTest('DEMO2-BLOG-02 Hiển thị danh sách và nội dung thẻ bài viết', async ({ content }) => {
  await test.step('Mở danh sách Blog', () => content.open(data.blog.path));
  await test.step('Kiểm tra nhiều thẻ và nội dung mẫu', async () => {
    await expect(content.blogCards.nth(1)).toBeVisible();
    const card = content.blogCard(data.blog.articleTitle);
    await expect(card.getByRole('heading', { name: data.blog.articleTitle, exact: true })).toBeVisible();
    await expect(card.locator('img')).toBeVisible();
    await expect(card.getByText(/đăng bởi/i)).toBeVisible();
    await expect(card.locator('.colorCardTitle')).toHaveText(/\S/);
    await expect(card.getByRole('link', { name: data.blog.more, exact: true })).toBeVisible();
  });
});

publicTest('DEMO2-BLOG-03 Hiển thị các chủ đề Blog', async ({ content }) => {
  await test.step('Mở Blog và kiểm tra từng nhãn chủ đề', async () => {
    await content.open(data.blog.path);
    for (const category of data.blog.categories) {
      await expect(content.blog.getByRole('link', { name: category, exact: true })).toBeVisible();
    }
  });
});

publicTest('DEMO2-BLOG-04 Xem thêm dẫn đến nội dung bài viết', async ({ content, page }) => {
  await test.step('Kiểm tra đích của liên kết Xem thêm', async () => {
    await content.open(data.blog.path);
    const more = content.blogCard(data.blog.articleTitle)
      .getByRole('link', { name: data.blog.more, exact: true });
    await expect(more).toHaveAttribute('href', /^(?!\s*(?:#|javascript:))\S+/i);
    await more.click();
  });
  await test.step('Kiểm tra nội dung bài viết sau điều hướng', async () => {
    await expect(page).not.toHaveURL(data.blog.path);
    await expect(page.getByRole('heading', { name: data.blog.articleTitle, exact: true })).toBeVisible();
  });
});

publicTest('DEMO2-EVENT-01 Mở trang Sự kiện từ thanh điều hướng', async ({ page, content }) => {
  await test.step('Bấm Sự kiện từ trang chủ', () => content.openFromHome(data.events.link));
  await test.step('Kiểm tra URL và tiêu đề trang sự kiện', async () => {
    await expect(page).toHaveURL(data.events.path);
    await expect(page.getByRole('heading', { name: data.events.heading, exact: true })).toBeVisible();
  });
});

publicTest('DEMO2-EVENT-02 Hiển thị bộ đếm và nút hành động', async ({ page, content }) => {
  await test.step('Mở trang Sự kiện và kiểm tra bộ đếm', async () => {
    await content.open(data.events.path);
    await expect(content.countdown).toHaveCount(data.events.countdown.length);
    for (const unit of data.events.countdown) {
      const counter = content.countdown.filter({ has: page.getByText(unit, { exact: true }) });
      await expect(counter).toBeVisible();
      await expect(counter).toContainText(/\d/);
    }
  });
  await test.step('Kiểm tra nội dung giới thiệu và các nút', async () => {
    await expect(page.getByRole('heading', { name: data.events.subheading, exact: true })).toBeVisible();
    for (const action of data.events.actions) {
      await expect(page.getByRole('button', { name: action, exact: true })).toBeEnabled();
    }
  });
});

for (const event of data.events.details) {
  publicTest(event.id + ' Mở ' + event.name, async ({ page, content }) => {
    await test.step('Mở sự kiện từ menu thả xuống', () =>
      content.openEventFromMenu(data.events.link, event.name));
    await test.step('Kiểm tra URL và trang đích không hiển thị 404', async () => {
      await expect(page).toHaveURL(event.path);
      await expect(content.notFound).toBeHidden();
    });
  });
}
