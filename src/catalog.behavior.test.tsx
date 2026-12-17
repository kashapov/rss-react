import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App, AppRoutes } from './App.tsx';
import { Pagination } from './components/Pagination.tsx';
import { mockPage, mockPageTwo, stubCharactersApi } from './test/mockCharactersApi.ts';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('catalog behavior', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', stubCharactersApi());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders App with BrowserRouter', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /characters/iu })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
    });
  });

  it('paginates via Next and updates the list', async () => {
    const user = userEvent.setup();
    const fetchMock = stubCharactersApi();
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (/\/character\/\d+/u.test(url)) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockPage.results[0]),
        });
      }
      if (url.includes('page=2')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockPageTwo),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockPage),
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    renderRoute('/?page=1');
    await screen.findByRole('link', { name: /rick sanchez/iu });

    await user.click(screen.getByRole('button', { name: /next/iu }));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /morty smith/iu })).toBeInTheDocument();
    });
    expect(screen.getByText(/page 2 of 2/iu)).toBeInTheDocument();
  });

  it('resets page to 1 when submitting a search', async () => {
    const user = userEvent.setup();
    renderRoute('/?page=2&search=old');

    await waitFor(() => {
      expect(screen.getByDisplayValue('old')).toBeInTheDocument();
    });

    const input = screen.getByRole('searchbox', { name: /search characters/iu });
    await user.clear(input);
    await user.type(input, 'rick');
    await user.click(screen.getByRole('button', { name: /^search$/iu }));

    await waitFor(() => {
      expect(vi.mocked(fetch)).toHaveBeenCalledWith(
        expect.stringContaining('page=1&name=rick'),
        expect.anything(),
      );
    });
  });

  it('opens and closes character details', async () => {
    const user = userEvent.setup();
    renderRoute('/?page=1');
    await screen.findByRole('link', { name: /rick sanchez/iu });

    await user.click(screen.getByRole('link', { name: /rick sanchez/iu }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: /close/iu }));
    await waitFor(() => {
      expect(screen.getByText(/select a character/iu)).toBeInTheDocument();
    });
  });

  it('shows an empty state when the API returns no results', async () => {
    vi.stubGlobal('fetch', stubCharactersApi({ listStatus: 404 }));

    renderRoute('/?page=1&search=zzzz');
    await waitFor(() => {
      expect(screen.getByText(/no characters found/iu)).toBeInTheDocument();
    });
  });

  it('shows a list error message', async () => {
    vi.stubGlobal('fetch', stubCharactersApi({ listStatus: 500 }));

    renderRoute('/?page=1');
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/failed to load characters/iu);
    });
  });

  it('shows a detail error message', async () => {
    vi.stubGlobal('fetch', stubCharactersApi({ detailStatus: 404 }));

    renderRoute('/character/9?page=1');
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/failed to load character/iu);
    });
  });

  it('hides pagination when there are no pages', async () => {
    vi.stubGlobal(
      'fetch',
      stubCharactersApi({
        list: { info: { count: 0, pages: 0, next: null, prev: null }, results: [] },
      }),
    );

    renderRoute('/?page=1');
    await waitFor(() => {
      expect(screen.getByText(/no characters found/iu)).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /next/iu })).not.toBeInTheDocument();
  });

  it('requests page 1 when the URL has no page param', async () => {
    renderRoute('/');
    await waitFor(() => {
      expect(vi.mocked(fetch)).toHaveBeenCalledWith(
        expect.stringContaining('page=1'),
        expect.anything(),
      );
    });
    await screen.findByRole('heading', { name: /characters/iu });
  });
});

describe('Pagination control', () => {
  it('calls onPageChange for Previous when enabled', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(<Pagination page={2} pageCount={3} onPageChange={onPageChange} />);
    await user.click(screen.getByRole('button', { name: /previous/iu }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});
