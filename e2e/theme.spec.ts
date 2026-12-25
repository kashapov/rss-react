import { expect, test } from '@playwright/test';
import { openCatalog } from './helpers';

test.use({ colorScheme: 'light' });

test('switches theme, updates page background color, and persists across reload', async ({
  page,
}) => {
  await openCatalog(page);

  const root = page.locator(':root');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(root).toHaveCSS('background-color', 'rgb(232, 238, 244)');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();

  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('background-color', 'rgb(15, 23, 32)');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.reload();

  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('background-color', 'rgb(15, 23, 32)');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.getByRole('link', { name: /cart/iu }).click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('background-color', 'rgb(15, 23, 32)');
});
