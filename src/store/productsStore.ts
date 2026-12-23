import { create } from 'zustand';

const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

export type ProductsState =
  | { status: 'idle'; products: []; error: null }
  | { status: 'loading'; products: []; error: null }
  | { status: 'success'; products: Product[]; error: null }
  | { status: 'error'; products: []; error: string };

export interface ProductsActions {
  fetchProducts: () => Promise<void>;
}

export type ProductsStore = ProductsState & ProductsActions;

const isProduct = (value: unknown): value is Product =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  typeof value.id === 'number' &&
  'title' in value &&
  typeof value.title === 'string' &&
  'price' in value &&
  typeof value.price === 'number' &&
  'description' in value &&
  typeof value.description === 'string' &&
  'category' in value &&
  typeof value.category === 'string' &&
  'image' in value &&
  typeof value.image === 'string';

const isProductArray = (value: unknown): value is Product[] =>
  Array.isArray(value) && value.every((item) => isProduct(item));

export const useProductsStore = create<ProductsStore>()((set, get) => {
  const setProductsState = (next: ProductsState) => set(next);

  return {
    status: 'idle',
    products: [],
    error: null,
    fetchProducts: async () => {
      const { status } = get();
      if (status === 'loading' || status === 'success') {
        return;
      }
      setProductsState({ status: 'loading', products: [], error: null });
      try {
        const response = await fetch(PRODUCTS_API_URL);
        if (!response.ok) {
          throw new Error(`Failed to fetch products: HTTP ${response.status}`);
        }
        const data: unknown = await response.json();
        if (!isProductArray(data)) {
          throw new Error('Invalid products response format');
        }
        setProductsState({ status: 'success', products: data, error: null });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error while loading products';
        setProductsState({ status: 'error', products: [], error: message });
      }
    },
  };
});
