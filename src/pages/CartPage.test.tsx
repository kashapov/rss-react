import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from '../store/cartStore';
import { useProductsStore, type Product, type ProductsState } from '../store/productsStore';
import { CartPage } from './CartPage';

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

const pendingStates: ProductsState[] = [
  { status: 'idle', products: [], error: null },
  { status: 'loading', products: [], error: null },
];

function resetStores() {
  useProductsStore.setState({ status: 'idle', products: [], error: null });
  useCartStore.setState({ items: {} });
}

function renderCart() {
  return render(
    <MemoryRouter>
      <CartPage />
    </MemoryRouter>,
  );
}

describe('CartPage states', () => {
  beforeEach(resetStores);
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows empty state with catalog link when cart has no items', () => {
    renderCart();
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse catalog/iu })).toHaveAttribute('href', '/');
  });

  it.each(pendingStates)(
    'shows loading state when cart has items and status is $status',
    (productsState) => {
      useCartStore.setState({ items: { 1: 2 } });
      useProductsStore.setState(productsState);
      renderCart();
      expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
      expect(screen.queryByText(/your cart is empty/iu)).not.toBeInTheDocument();
    },
  );

  it('shows error and loads cart items after clicking Retry', async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: { 1: 1 } });
    useProductsStore.setState({ status: 'error', products: [], error: 'Network error' });
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(sampleProducts) })),
    );

    renderCart();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/iu }));
    expect(await screen.findByText('Backpack')).toBeInTheDocument();
  });
});

describe('CartPage item actions', () => {
  beforeEach(() => {
    resetStores();
    useProductsStore.setState({ status: 'success', products: sampleProducts, error: null });
  });

  it('increments and decrements item quantity', async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: { 1: 1 } });
    renderCart();

    await user.click(screen.getByRole('button', { name: 'Increase quantity: Backpack' }));
    expect(screen.getByText('2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decrease quantity: Backpack' }));
    expect(screen.getByText('1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decrease quantity: Backpack' }));
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });

  it('renders multiple items and removes only the clicked one', async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: { 1: 3, 2: 1 } });
    renderCart();

    expect(screen.getByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('T-Shirt')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove: Backpack' }));
    expect(screen.queryByText('Backpack')).not.toBeInTheDocument();
    expect(screen.getByText('T-Shirt')).toBeInTheDocument();
    expect(screen.queryByText(/your cart is empty/iu)).not.toBeInTheDocument();
  });
});

describe('CartPage unavailable item', () => {
  beforeEach(() => {
    resetStores();
    useProductsStore.setState({ status: 'success', products: sampleProducts, error: null });
  });

  it('shows unavailable row and lets user remove it', async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: { 999: 2 } });
    renderCart();

    expect(screen.getByText(/unavailable item/iu)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove: Unavailable item #999' }));
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });
});
