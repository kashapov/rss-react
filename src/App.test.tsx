import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';

describe('App routes', () => {
  it('renders the catalog home heading', () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /characters/iu })).toBeInTheDocument();
  });

  it('renders the about page', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('renders the 404 page for unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/iu })).toBeInTheDocument();
  });
});
