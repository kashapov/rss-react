import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const CART_STORAGE_KEY = 'rss-react:state-management:cart';

export interface CartState {
  items: Partial<Record<number, number>>;
}

export interface CartActions {
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

export type CartStore = CartState & CartActions;

export function parsePersistedItems(persistedState: unknown): CartState['items'] {
  if (
    typeof persistedState !== 'object' ||
    persistedState === null ||
    !('items' in persistedState)
  ) {
    return {};
  }

  const rawItems = persistedState.items;
  if (typeof rawItems !== 'object' || rawItems === null || Array.isArray(rawItems)) {
    return {};
  }

  const validItems: CartState['items'] = {};
  for (const [key, value] of Object.entries(rawItems)) {
    if (!/^\d+$/u.test(key)) {
      continue;
    }
    const id = Number(key);
    if (id > 0 && typeof value === 'number' && Number.isInteger(value) && value > 0) {
      validItems[id] = value;
    }
  }

  return validItems;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: {},
      addItem: (productId) =>
        set((state) => ({
          items: {
            ...state.items,
            [productId]: (state.items[productId] ?? 0) + 1,
          },
        })),
      removeItem: (productId) =>
        set((state) => {
          const { [productId]: _removed, ...rest } = state.items;
          return { items: rest };
        }),
      setQuantity: (productId, quantity) => {
        if (!Number.isInteger(quantity)) {
          return;
        }
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: {
            ...state.items,
            [productId]: quantity,
          },
        }));
      },
      clearCart: () => set({ items: {} }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      partialize: (state) => ({ items: state.items }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        items: parsePersistedItems(persistedState),
      }),
    },
  ),
);
