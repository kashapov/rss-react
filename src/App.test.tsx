import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useCartStore } from './store/cartStore';
import { useProductsStore } from './store/productsStore';

describe('App', () => {
  beforeEach(() => {
    useProductsStore.setState({ status: 'idle', products: [], error: null });
    useCartStore.setState({ items: {} });
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the starting heading and catalog', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /mini-shop/iu })).toBeInTheDocument();
    expect(await screen.findByText(/no products/iu)).toBeInTheDocument();
  });
});
