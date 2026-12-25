import { expect, test } from '@playwright/test';
import { MOCK_PRODUCTS, openCatalog } from './helpers';

test('adds a product from catalog and shows only it in the cart', async ({ page }) => {
  await openCatalog(page);

  await page.getByRole('button', { name: `Add to cart: ${MOCK_PRODUCTS[0].title}` }).click();

  const cartLink = page.getByRole('link', { name: /cart.*1 item.*\$19\.99/iu });
  await expect(cartLink).toBeVisible();

  await cartLink.click();

  await expect(page.getByRole('heading', { level: 2, name: /cart/iu })).toBeVisible();

  const backpackRow = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: MOCK_PRODUCTS[0].title }),
  });
  await expect(backpackRow.getByText('$19.99', { exact: true })).toBeVisible();
  await expect(backpackRow.getByText('1', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: MOCK_PRODUCTS[1].title })).toHaveCount(0);
});

test('updates item quantities, recalculates header summary, and removes items', async ({
  page,
}) => {
  await openCatalog(page);

  await page.getByRole('button', { name: `Add to cart: ${MOCK_PRODUCTS[0].title}` }).click();
  await page.getByRole('button', { name: `Add to cart: ${MOCK_PRODUCTS[1].title}` }).click();
  await expect(page.getByRole('link', { name: /cart.*2 items.*\$69\.99/iu })).toBeVisible();

  const increaseBackpack = page.getByRole('button', {
    name: `Increase quantity: ${MOCK_PRODUCTS[0].title}`,
  });
  await increaseBackpack.click();
  await increaseBackpack.click();
  await expect(page.getByRole('link', { name: /cart.*4 items.*\$109\.97/iu })).toBeVisible();

  await page.getByRole('button', { name: `Decrease quantity: ${MOCK_PRODUCTS[0].title}` }).click();
  await expect(page.getByRole('link', { name: /cart.*3 items.*\$89\.98/iu })).toBeVisible();

  await page.getByRole('link', { name: /cart.*3 items.*\$89\.98/iu }).click();

  const backpackRow = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: MOCK_PRODUCTS[0].title }),
  });
  const jacketRow = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: MOCK_PRODUCTS[1].title }),
  });
  await expect(backpackRow.getByText('2', { exact: true })).toBeVisible();
  await expect(jacketRow.getByText('1', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: `Remove: ${MOCK_PRODUCTS[1].title}` }).click();
  await expect(jacketRow).toHaveCount(0);
  await expect(page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu })).toBeVisible();

  await page.getByRole('button', { name: `Remove: ${MOCK_PRODUCTS[0].title}` }).click();
  await expect(page.getByText(/your cart is empty/iu)).toBeVisible();
  await expect(page.getByRole('link', { name: /cart.*0 items.*\$0\.00/iu })).toBeVisible();
});

test('keeps cart state across client navigation and page reload', async ({ page }) => {
  await openCatalog(page);

  await page.getByRole('button', { name: `Add to cart: ${MOCK_PRODUCTS[0].title}` }).click();
  await page.getByRole('button', { name: `Increase quantity: ${MOCK_PRODUCTS[0].title}` }).click();
  await expect(page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu })).toBeVisible();

  await page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu }).click();
  const backpackRow = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: MOCK_PRODUCTS[0].title }),
  });
  await expect(backpackRow.getByText('2', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Catalog' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /catalog/iu })).toBeVisible();
  await expect(page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: MOCK_PRODUCTS[0].title })).toBeVisible();
  await expect(page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu })).toBeVisible();

  await page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu }).click();
  await page.reload();
  await expect(backpackRow.getByText('2', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /cart.*2 items.*\$39\.98/iu })).toBeVisible();
});
