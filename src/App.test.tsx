import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';

const mockPage = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://example.com/rick.png',
    },
  ],
};

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('App routes', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockPage),
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the catalog home heading', async () => {
    renderRoute('/?page=1');
    expect(screen.getByRole('heading', { name: /characters/iu })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    });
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
