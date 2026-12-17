import { describe, expect, it, vi, afterEach } from 'vitest';
import { fetchCharacter, fetchCharacters } from './characters.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('characters api', () => {
  it('fetches a page with optional name filter', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({ info: { count: 0, pages: 0, next: null, prev: null }, results: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchCharacters({ page: 2, name: '  rick ' });

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=rick',
      expect.objectContaining({ signal: undefined }),
    );
  });

  it('treats list 404 as an empty page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: 'There is nothing here' }),
      }),
    );

    await expect(fetchCharacters({ page: 1, name: 'zzz' })).resolves.toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('throws on non-ok list responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      }),
    );

    await expect(fetchCharacters({ page: 1, name: '' })).rejects.toThrow(/500/u);
  });

  it('fetches a character by id and throws on failure', async () => {
    const ok = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({ id: 1, name: 'Rick', status: 'Alive', species: 'Human', image: 'x' }),
    });
    vi.stubGlobal('fetch', ok);
    await expect(fetchCharacter('1')).resolves.toMatchObject({ id: 1, name: 'Rick' });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      }),
    );
    await expect(fetchCharacter('999')).rejects.toThrow(/999/u);
  });
});
