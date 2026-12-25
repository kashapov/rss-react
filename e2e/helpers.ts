import { expect, type Page } from '@playwright/test';

export interface MockProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"></svg>';

export const MOCK_PRODUCTS: MockProduct[] = [
  {
    id: 1,
    title: 'Everyday Backpack',
    price: 19.99,
    description: 'Compact backpack for daily use',
    category: 'bags',
    image: PLACEHOLDER_IMAGE,
  },
  {
    id: 2,
    title: 'Warm Jacket',
    price: 50,
    description: 'Comfortable jacket for cool weather',
    category: 'clothing',
    image: PLACEHOLDER_IMAGE,
  },
];

export async function mockProductsApi(page: Page): Promise<void> {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_PRODUCTS),
    });
  });
}

export async function openCatalog(page: Page): Promise<void> {
  await mockProductsApi(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /mini-shop/iu })).toBeVisible();
  await expect(page.getByRole('heading', { name: MOCK_PRODUCTS[0].title })).toBeVisible();
}
