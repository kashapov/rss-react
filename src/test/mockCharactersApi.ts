import { vi } from 'vitest';

export const mockCharacter = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://example.com/rick.png',
};

export const mockPage = {
  info: { count: 2, pages: 2, next: 'next', prev: null },
  results: [mockCharacter],
};

export const mockPageTwo = {
  info: { count: 2, pages: 2, next: null, prev: 'prev' },
  results: [
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      image: 'https://example.com/morty.png',
    },
  ],
};

export function stubCharactersApi(
  options: {
    list?: unknown;
    detail?: unknown;
    listStatus?: number;
    detailStatus?: number;
  } = {},
) {
  const listPayload = options.list ?? mockPage;
  const detailPayload = options.detail ?? mockCharacter;
  const listStatus = options.listStatus ?? 200;
  const detailStatus = options.detailStatus ?? 200;

  return vi.fn().mockImplementation((input: RequestInfo | URL) => {
    const url = String(input);
    const isDetail = /\/character\/\d+/u.test(url);

    if (isDetail) {
      return Promise.resolve({
        ok: detailStatus >= 200 && detailStatus < 300,
        status: detailStatus,
        json: () => Promise.resolve(detailPayload),
      });
    }

    return Promise.resolve({
      ok: listStatus >= 200 && listStatus < 300,
      status: listStatus,
      json: () => Promise.resolve(listPayload),
    });
  });
}
