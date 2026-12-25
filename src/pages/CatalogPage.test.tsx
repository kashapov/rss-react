import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from '../store/cartStore';
import { useProductsStore, type Product } from '../store/productsStore';
import { CatalogPage } from './CatalogPage';

const sampleProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 109.95,
    description: 'A sturdy backpack',
    category: 'bags',
    image: 'https://example.com/backpack.png',
  },
  {
    id: 2,
    title: 'T-Shirt',
    price: 22.3,
    description: 'Cotton shirt',
    category: 'clothing',
    image: 'https://example.com/shirt.png',
  },
];

function resetStores() {
  useProductsStore.setState({ status: 'idle', products: [], error: null });
  useCartStore.setState({ items: {} });
}

describe('CatalogPage states', () => {
  beforeEach(resetStores);
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows loading state while request is pending', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    render(<CatalogPage />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
  });

  it('renders product list after successful fetch', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(sampleProducts) })),
    );
    render(<CatalogPage />);
    expect(await screen.findByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('T-Shirt')).toBeInTheDocument();
    expect(screen.queryByText(/no products/iu)).not.toBeInTheDocument();
  });

  it('shows empty message when catalog has no products', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) })),
    );
    render(<CatalogPage />);
    expect(await screen.findByText(/no products/iu)).toBeInTheDocument();
  });
});

describe('CatalogPage error and retry', () => {
  beforeEach(resetStores);
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows error and loads products after clicking Retry', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(sampleProducts),
      });
    vi.stubGlobal('fetch', fetchMock);
    render(<CatalogPage />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/iu }));
    expect(await screen.findByText('Backpack')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
