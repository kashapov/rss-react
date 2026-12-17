import { expect, type Locator, type Page } from '@playwright/test';

export class NotFoundPage {
  readonly heading: Locator;
  readonly backHome: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: /404/iu });
    this.backHome = page.getByRole('link', { name: /back to home/iu });
  }

  async openUnknown(path = '/this-route-does-not-exist') {
    await this.page.goto(path);
    await expect(this.heading).toBeVisible();
  }
}
