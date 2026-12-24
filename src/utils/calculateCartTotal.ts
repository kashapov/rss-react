import type { CartState } from '../store/cartStore';
import type { Product } from '../store/productsStore';

export function calculateCartTotal(
  items: CartState['items'],
  products: readonly Product[],
): number {
  let totalCents = 0;

  for (const product of products) {
    const quantity = items[product.id];
    if (quantity && quantity > 0) {
      totalCents += Math.round(product.price * 100) * quantity;
    }
  }

  return totalCents / 100;
}
