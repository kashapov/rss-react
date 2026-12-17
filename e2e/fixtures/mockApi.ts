import type { Page } from '@playwright/test';

const character = (id: number, name: string) => ({
  id,
  name,
  status: 'Alive',
  species: 'Human',
  image: `https://example.com/${id}.png`,
});

const pageOne = {
  info: { count: 3, pages: 2, next: 'next', prev: null },
  results: [
    character(1, 'Rick Sanchez'),
    character(2, 'Morty Smith'),
    character(3, 'Summer Smith'),
  ],
};

const pageTwo = {
  info: { count: 3, pages: 2, next: null, prev: 'prev' },
  results: [character(4, 'Beth Smith'), character(5, 'Jerry Smith'), character(6, 'Birdperson')],
};

const searchRick = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [character(1, 'Rick Sanchez')],
};

/** Stable API responses so E2E does not depend on the live Rick & Morty service. */
export async function mockCharactersApi(page: Page) {
  await page.route('**/api/character/*', async (route) => {
    const url = new URL(route.request().url());
    const id = url.pathname.split('/').pop();
    const found = [...pageOne.results, ...pageTwo.results].find((item) => String(item.id) === id);

    if (!found) {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Not found' }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(found),
    });
  });

  await page.route('**/api/character?**', async (route) => {
    const url = new URL(route.request().url());
    const pageParam = url.searchParams.get('page') ?? '1';
    const name = url.searchParams.get('name');

    if (name?.toLowerCase() === 'rick') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(searchRick),
      });
      return;
    }

    const payload = pageParam === '2' ? pageTwo : pageOne;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(payload),
    });
  });
}
