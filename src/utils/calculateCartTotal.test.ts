import { describe, expect, it } from 'vitest';
import type { Product } from '../store/productsStore';
import { calculateCartTotal } from './calculateCartTotal';

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  description: 'Test product',
  category: 'test',
  image: `https://example.com/${id}.png`,
});

describe('calculateCartTotal', () => {
  it('returns 0 for an empty cart', () => {
    expect(calculateCartTotal({}, [makeProduct(1, 10)])).toBe(0);
  });

  it('sums multiple products with different quantities', () => {
    const products = [makeProduct(1, 109.95), makeProduct(2, 22.3)];
    expect(calculateCartTotal({ 1: 2, 2: 3 }, products)).toBe(286.8);
  });

  it('ignores unavailable items not present in catalog', () => {
    const products = [makeProduct(1, 15.5)];
    expect(calculateCartTotal({ 1: 2, 999: 5 }, products)).toBe(31);
  });

  it('avoids floating point errors for prices like 0.1 and 0.2', () => {
    const products = [makeProduct(1, 0.1), makeProduct(2, 0.2)];
    expect(calculateCartTotal({ 1: 1, 2: 1 }, products)).toBe(0.3);
  });

  it('rounds cents accurately for prices like 19.99 * 3', () => {
    const products = [makeProduct(1, 19.99)];
    expect(calculateCartTotal({ 1: 3 }, products)).toBe(59.97);
  });
});
