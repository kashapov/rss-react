import { beforeEach, describe, expect, it } from 'vitest';
import { CART_STORAGE_KEY, useCartStore } from './cartStore';

beforeEach(() => {
  useCartStore.setState({ items: {} });
  localStorage.clear();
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

describe('useCartStore - persistence', () => {
  it('saves only items to localStorage when cart changes', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().setQuantity(2, 3);

    const raw = localStorage.getItem(CART_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw ?? '{}')).toEqual({
      state: { items: { 1: 1, 2: 3 } },
      version: 1,
    });
  });

  it('rehydrates valid cart items from localStorage', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: { 1: 2, 5: 1 } }, version: 1 }),
    );

    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({ 1: 2, 5: 1 });
  });
});

describe('useCartStore - damaged storage', () => {
  it('handles broken JSON, null state, arrays, and invalid items safely', async () => {
    localStorage.setItem(CART_STORAGE_KEY, 'abc');
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({});

    useCartStore.setState({ items: { 7: 7 } });
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ state: null, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({});

    useCartStore.setState({ items: { 7: 7 } });
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ state: { items: null }, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({});

    useCartStore.setState({ items: { 7: 7 } });
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: [5, 6] }, version: 1 }),
    );
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({});

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        state: { items: { 1: 2, 2: -5, 3: 1.5, abc: 4, 0: 1, 4: '2' } },
        version: 1,
      }),
    );
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({ 1: 2 });
  });
});
