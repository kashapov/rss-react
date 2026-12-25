import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useCartStore } from './store/cartStore';
import { useProductsStore } from './store/productsStore';

function setupAppTest() {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  useProductsStore.setState({ status: 'idle', products: [], error: null });
  useCartStore.setState({ items: {} });
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) })),
  );
}

describe('App routes', () => {
  beforeEach(setupAppTest);
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders catalog on /', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: /mini-shop/iu })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: /catalog/iu })).toBeInTheDocument();
    expect(await screen.findByText(/no products/iu)).toBeInTheDocument();
  });

  it('renders cart on /cart and fetches products', async () => {
    render(
      <MemoryRouter initialEntries={['/cart']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { level: 2, name: /cart/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /cart/iu })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Catalog' })).not.toHaveAttribute('aria-current');
    await waitFor(() => {
      expect(vi.mocked(globalThis.fetch)).toHaveBeenCalledTimes(1);
    });
  });

  it('renders 404 page inside Layout with link back to catalog', async () => {
    render(
      <MemoryRouter initialEntries={['/abc']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: /mini-shop/iu })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /main navigation/iu })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 2, name: /page not found/iu }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to catalog/iu })).toHaveAttribute('href', '/');
  });
});

describe('App navigation', () => {
  beforeEach(setupAppTest);
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('navigates to cart when clicking Cart link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/no products/iu)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /cart/iu }));
    expect(screen.getByRole('heading', { level: 2, name: /cart/iu })).toBeInTheDocument();
  });

  it('renders theme toggle in the header and switches theme on click', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/no products/iu)).toBeInTheDocument();
    const header = screen.getByRole('banner');
    const toggle = within(header).getByRole('button', { name: /switch to dark theme/iu });
    await user.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
