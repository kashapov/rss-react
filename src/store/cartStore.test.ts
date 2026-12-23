import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';

beforeEach(() => {
  useCartStore.setState({ items: {} });
});

describe('useCartStore - addItem', () => {
  it('adds a product with quantity 1', () => {
    useCartStore.getState().addItem(1);
    expect(useCartStore.getState().items).toEqual({ 1: 1 });
  });

  it('increments quantity when adding the same product again', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(1);
    expect(useCartStore.getState().items).toEqual({ 1: 2 });
  });

  it('keeps existing items and does not mutate previous items on addItem', () => {
    useCartStore.getState().addItem(1);
    const prevItems = useCartStore.getState().items;
    useCartStore.getState().addItem(2);
    expect(useCartStore.getState().items).toEqual({ 1: 1, 2: 1 });
    expect(useCartStore.getState().items).not.toBe(prevItems);
    expect(prevItems).toEqual({ 1: 1 });
  });
});

describe('useCartStore - removeItem', () => {
  it('removes one product while keeping others without mutating previous items', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    const prevItems = useCartStore.getState().items;
    useCartStore.getState().removeItem(1);
    expect(useCartStore.getState().items).toEqual({ 2: 1 });
    expect(useCartStore.getState().items).not.toBe(prevItems);
    expect(prevItems).toEqual({ 1: 1, 2: 1 });
  });

  it('ignores removing a product that is not in the cart', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().removeItem(999);
    expect(useCartStore.getState().items).toEqual({ 1: 1 });
  });
});

describe('useCartStore - setQuantity', () => {
  it('sets quantity without mutating previous items or losing others', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    const prevItems = useCartStore.getState().items;
    useCartStore.getState().setQuantity(1, 5);
    expect(useCartStore.getState().items).toEqual({ 1: 5, 2: 1 });
    expect(useCartStore.getState().items).not.toBe(prevItems);
    expect(prevItems).toEqual({ 1: 1, 2: 1 });
  });

  it('adds a product with the given quantity if it was not in the cart', () => {
    useCartStore.getState().setQuantity(999, 3);
    expect(useCartStore.getState().items).toEqual({ 999: 3 });
  });

  it('removes product when given 0 or a negative integer', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().setQuantity(1, 0);
    expect(useCartStore.getState().items).toEqual({ 2: 1 });
    useCartStore.getState().setQuantity(2, -1);
    expect(useCartStore.getState().items).toEqual({});
  });

  it('ignores non-integer quantities like 1.5 and NaN', () => {
    useCartStore.getState().addItem(1);
    const prevItems = useCartStore.getState().items;
    useCartStore.getState().setQuantity(1, 1.5);
    useCartStore.getState().setQuantity(1, -1.5);
    useCartStore.getState().setQuantity(1, Number.NaN);
    expect(useCartStore.getState().items).toBe(prevItems);
    expect(useCartStore.getState().items).toEqual({ 1: 1 });
  });
});

describe('useCartStore - clearCart', () => {
  it('clears all items from the cart', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toEqual({});
  });
});
