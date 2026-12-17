import { expect, type Locator, type Page } from '@playwright/test';

/** Page Object for the Character Catalog user journeys. */
export class CatalogPage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly closeButton: Locator;
  readonly emptyDetail: Locator;
  readonly listRegion: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: /characters/iu });
    this.searchInput = page.getByRole('searchbox', { name: /search characters/iu });
    this.searchButton = page.getByRole('button', { name: /^search$/iu });
    this.nextButton = page.getByRole('button', { name: /next/iu });
    this.previousButton = page.getByRole('button', { name: /previous/iu });
    this.closeButton = page.getByRole('link', { name: /close/iu });
    this.emptyDetail = page.getByText(/select a character/iu);
    this.listRegion = page.getByRole('region', { name: /character list/iu });
  }

  async open(path = '/?page=1') {
    await this.page.goto(path);
    await expect(this.heading).toBeVisible();
  }

  async waitForListLoaded() {
    await expect(this.nextButton.or(this.page.getByText(/no characters found/iu))).toBeVisible();
  }

  async search(name: string) {
    await this.searchInput.fill(name);
    await this.searchButton.click();
  }

  async nextPage() {
    await expect(this.nextButton).toBeEnabled();
    await this.nextButton.click();
  }

  characterLinks() {
    return this.listRegion.getByRole('link');
  }

  characterLink(name: RegExp | string) {
    return this.listRegion.getByRole('link', { name });
  }

  pageLabel(pageNumber: number) {
    return this.page.getByText(`Page ${pageNumber} of`, { exact: false });
  }
}
