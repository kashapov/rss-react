import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';

const mockCharacter = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://example.com/rick.png',
};

const mockPage = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [mockCharacter],
};

function mockFetch() {
  return vi.fn().mockImplementation((input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/character/')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockCharacter),
      });
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockPage),
    });
  });
}

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('App routes', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the catalog home heading', async () => {
    renderRoute('/?page=1');
    expect(screen.getByRole('heading', { name: /characters/iu })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
    });
  });

  it('renders character details beside the list', async () => {
    renderRoute('/character/1?page=1');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    });
    expect(screen.getByText(/status:\s*alive/iu)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /close/iu })).toBeInTheDocument();
  });

  it('renders the about page', () => {
    renderRoute('/about');
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('renders the 404 page for unknown routes', () => {
    renderRoute('/does-not-exist');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/iu })).toBeInTheDocument();
  });
});
