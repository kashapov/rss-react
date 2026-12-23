import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProductsStore, type Product } from './productsStore';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 109.95,
    description: 'Fits a 15-inch laptop',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/1.jpg',
  },
];

beforeEach(() => {
  useProductsStore.setState(useProductsStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useProductsStore - loading products', () => {
  it('stores products on success', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    });
    vi.stubGlobal('fetch', fetchMock);
    await useProductsStore.getState().fetchProducts();
    const state = useProductsStore.getState();
    expect(state.status).toBe('success');
    expect(state.products).toEqual(mockProducts);
    expect(state.error).toBeNull();
  });

  it('sends one request when called twice while loading', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    });
    vi.stubGlobal('fetch', fetchMock);
    await Promise.all([
      useProductsStore.getState().fetchProducts(),
      useProductsStore.getState().fetchProducts(),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not request again after success', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    });
    vi.stubGlobal('fetch', fetchMock);
    await useProductsStore.getState().fetchProducts();
    await useProductsStore.getState().fetchProducts();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('useProductsStore - errors', () => {
  it('sets error state on HTTP error response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await useProductsStore.getState().fetchProducts();
    const state = useProductsStore.getState();
    expect(state.status).toBe('error');
    expect(state.products).toEqual([]);
    expect(state.error).toContain('500');
  });

  it('sets error state on invalid response format', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ broken: true }) }),
    );
    await useProductsStore.getState().fetchProducts();
    const state = useProductsStore.getState();
    expect(state.status).toBe('error');
    expect(state.products).toEqual([]);
    expect(state.error).toBeTruthy();
  });

  it('sets error state when one product has a wrong field type', async () => {
    const invalidProducts = [mockProducts[0], { ...mockProducts[0], id: 2, price: '19.99' }];
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(invalidProducts) }),
    );
    await useProductsStore.getState().fetchProducts();
    const state = useProductsStore.getState();
    expect(state.status).toBe('error');
    expect(state.products).toEqual([]);
    expect(state.error).toBeTruthy();
  });
});

describe('useProductsStore - retry', () => {
  it('retries successfully after an error', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockProducts) });
    vi.stubGlobal('fetch', fetchMock);
    await useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().status).toBe('error');
    await useProductsStore.getState().fetchProducts();
    const state = useProductsStore.getState();
    expect(state.status).toBe('success');
    expect(state.products).toEqual(mockProducts);
    expect(state.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
