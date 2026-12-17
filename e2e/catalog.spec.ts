import { expect, test } from '@playwright/test';
import { mockCharactersApi } from './fixtures/mockApi';
import { CatalogPage } from './pages/catalog.page';
import { NotFoundPage } from './pages/not-found.page';

test.describe('Character Catalog journeys', () => {
  test.beforeEach(async ({ page }) => {
    await mockCharactersApi(page);
  });

  test('paginates the list', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.open('/?page=1');
    await catalog.waitForListLoaded();

    await expect(catalog.pageLabel(1)).toBeVisible();
    await catalog.nextPage();
    await expect(page).toHaveURL(/page=2/u);
    await expect(catalog.pageLabel(2)).toBeVisible();
    await expect(catalog.characterLink(/beth smith/iu)).toBeVisible();
  });

  test('searches and keeps the query in the URL', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.open('/?page=1');
    await catalog.waitForListLoaded();

    await catalog.search('rick');
    await expect(page).toHaveURL(/page=1/u);
    await expect(page).toHaveURL(/search=rick/u);
    await expect(catalog.characterLink(/rick sanchez/iu)).toBeVisible();
  });

  test('opens and closes character details', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.open('/?page=1');
    await catalog.waitForListLoaded();

    await catalog.characterLink(/rick sanchez/iu).click();
    await expect(page).toHaveURL(/\/character\/1/u);
    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
    await expect(catalog.closeButton).toBeVisible();

    await catalog.closeButton.click();
    await expect(catalog.emptyDetail).toBeVisible();
    await expect(page).toHaveURL(/\/(\?|$)/u);
  });

  test('shows a 404 page for unknown routes', async ({ page }) => {
    const notFound = new NotFoundPage(page);
    const catalog = new CatalogPage(page);

    await notFound.openUnknown();
    await expect(notFound.backHome).toBeVisible();
    await notFound.backHome.click();
    await expect(catalog.heading).toBeVisible();
  });
});
