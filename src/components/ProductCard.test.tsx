import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../store/cartStore';
import type { Product } from '../store/productsStore';
import { ProductCard } from './ProductCard';

const mockProduct: Product = {
  id: 1,
  title: 'Backpack',
  price: 109.95,
  description: 'A sturdy backpack',
  category: 'bags',
  image: 'https://example.com/backpack.png',
};

describe('ProductCard', () => {
  beforeEach(() => {
    useCartStore.setState({ items: {} });
  });

  it('renders product info and Add to cart button when quantity is 0', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByRole('img', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to cart: Backpack' })).toBeInTheDocument();
  });

  it('updates quantity on add, increment and decrement back to 0', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={mockProduct} />);
    await user.click(screen.getByRole('button', { name: 'Add to cart: Backpack' }));
    expect(screen.getByText('1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Increase quantity: Backpack' }));
    expect(screen.getByText('2')).toBeInTheDocument();
    const decreaseBtn = screen.getByRole('button', { name: 'Decrease quantity: Backpack' });
    await user.click(decreaseBtn);
    expect(screen.getByText('1')).toBeInTheDocument();
    await user.click(decreaseBtn);
    expect(screen.getByRole('button', { name: 'Add to cart: Backpack' })).toBeInTheDocument();
  });
});
