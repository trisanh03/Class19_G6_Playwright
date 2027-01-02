import { BasePage } from './base.page';

export class PublicContentPage extends BasePage {
  private readonly header = this.page.locator('section.header');

  readonly blog = this.page.locator('section.blogCourse');
  readonly blogCards = this.blog.locator('.cardBlog');
  readonly countdown = this.page.locator('section.events');
  readonly notFound = this.page.locator('.page_404');

  navigationLink(label: string) {
    return this.header.getByRole('link', { name: label, exact: true });
  }

  blogCard(title: string) {
    return this.blogCards.filter({
      has: this.page.getByRole('heading', { name: title, exact: true }),
    });
  }

  async openFromHome(label: string) {
    await this.open('/trangchu');
    await this.navigationLink(label).click();
  }

  async openEventFromMenu(menu: string, event: string) {
    await this.open('/trangchu');
    await this.navigationLink(menu).hover();
    await this.navigationLink(event).click();
  }
}
