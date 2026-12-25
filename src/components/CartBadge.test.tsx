import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { useCartStore } from '../store/cartStore';
import { type Product, useProductsStore } from '../store/productsStore';
import { CartBadge } from './CartBadge';

const PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 19.99,
    description: 'Daily backpack',
    category: 'bags',
    image: 'https://example.com/1.png',
  },
  {
    id: 2,
    title: 'Jacket',
    price: 50,
    description: 'Warm jacket',
    category: 'clothing',
    image: 'https://example.com/2.png',
  },
];

function resetStores() {
  useCartStore.setState({ items: {} });
  useProductsStore.setState({
    status: 'success',
    products: PRODUCTS,
    error: null,
    fetchProducts: vi.fn<() => Promise<void>>().mockResolvedValue(),
  });
}

describe('CartBadge', () => {
  beforeEach(resetStores);

  it('shows 0 and $0.00 when cart is empty', () => {
    render(<CartBadge />);
    expect(screen.getByText('(0) · $0.00')).toBeInTheDocument();
    expect(screen.getByText(', 0 items, $0.00')).toBeInTheDocument();
  });

  it('shows singular item label for 1 item and plural for multiple', () => {
    useCartStore.setState({ items: { 1: 1 } });
    const { rerender } = render(<CartBadge />);
    expect(screen.getByText(', 1 item, $19.99')).toBeInTheDocument();

    useCartStore.setState({ items: { 1: 3, 2: 1 } });
    rerender(<CartBadge />);
    expect(screen.getByText('(4) · $109.97')).toBeInTheDocument();
    expect(screen.getByText(', 4 items, $109.97')).toBeInTheDocument();
  });

  it('ignores unavailable items in count and total', () => {
    useCartStore.setState({ items: { 1: 2, 999: 5 } });
    render(<CartBadge />);
    expect(screen.getByText('(2) · $39.98')).toBeInTheDocument();
  });
});

describe('CartBadge loading and navigation', () => {
  beforeEach(resetStores);

  it('shows dash while catalog is loading or errored when cart has items', () => {
    useCartStore.setState({ items: { 1: 2 } });
    useProductsStore.setState({ status: 'loading', products: [] });
    const { rerender } = render(<CartBadge />);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText(', loading summary')).toBeInTheDocument();

    useProductsStore.setState({ status: 'error', products: [], error: 'Failed' });
    rerender(<CartBadge />);
    expect(screen.getByText(', summary unavailable')).toBeInTheDocument();
  });

  it('shows 0 and $0.00 when cart is empty even while catalog is loading', () => {
    useProductsStore.setState({ status: 'loading', products: [] });
    render(<CartBadge />);
    expect(screen.getByText('(0) · $0.00')).toBeInTheDocument();
    expect(screen.getByText(', 0 items, $0.00')).toBeInTheDocument();
  });

  it('keeps cart summary visible when navigating between Catalog and Cart', async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: { 1: 1, 2: 1 } });

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const cartLink = screen.getByRole('link', { name: /cart, 2 items, \$69\.99/iu });
    expect(cartLink).toBeInTheDocument();

    await user.click(cartLink);
    expect(screen.getByRole('heading', { name: /cart/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /cart, 2 items, \$69\.99/iu })).toBeInTheDocument();
  });
});
