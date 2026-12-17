import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import { stubCharactersApi } from './test/mockCharactersApi.ts';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('App routes', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', stubCharactersApi());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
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
