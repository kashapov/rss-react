import { useCartStore } from '../store/cartStore';
import { useProductsStore } from '../store/productsStore';
import { calculateCartTotal } from '../utils/calculateCartTotal';

export type CartSummaryStatus = 'ready' | 'loading' | 'error';

export interface CartSummary {
  itemCount: number;
  total: number;
  summaryStatus: CartSummaryStatus;
}

export function useCartSummary(): CartSummary {
  const items = useCartStore((state) => state.items);
  const products = useProductsStore((state) => state.products);
  const productsStatus = useProductsStore((state) => state.status);

  const hasItems = Object.values(items).some((qty) => Boolean(qty && qty > 0));
  if (!hasItems) {
    return { itemCount: 0, total: 0, summaryStatus: 'ready' };
  }

  if (productsStatus !== 'success') {
    const summaryStatus: CartSummaryStatus = productsStatus === 'error' ? 'error' : 'loading';
    return { itemCount: 0, total: 0, summaryStatus };
  }

  let itemCount = 0;
  for (const product of products) {
    const quantity = items[product.id];
    if (quantity && quantity > 0) {
      itemCount += quantity;
    }
  }

  return {
    itemCount,
    total: calculateCartTotal(items, products),
    summaryStatus: 'ready',
  };
}
