import { create } from 'zustand';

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

export const useCartStore = create<CartStore>()((set, get) => ({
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
}));
