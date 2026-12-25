import { Link } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { CartItemRow } from '../components/CartItemRow';
import { ErrorAlert } from '../components/ErrorAlert';
import { useCartStore } from '../store/cartStore';
import { useProductsStore } from '../store/productsStore';
import ui from '../styles/ui.module.css';
import styles from './CartPage.module.css';

export function CartPage() {
  const itemIds = useCartStore(useShallow((state) => Object.keys(state.items).map(Number)));
  const status = useProductsStore((state) => state.status);
  const products = useProductsStore((state) => state.products);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  const productsById = new Map(products.map((product) => [product.id, product]));

  return (
    <section aria-labelledby="cart-heading">
      <h2 id="cart-heading">Cart</h2>

      {itemIds.length === 0 && (
        <div className={styles.empty}>
          <p>Your cart is empty.</p>
          <Link to="/" className={ui.button}>
            Browse catalog
          </Link>
        </div>
      )}

      {itemIds.length > 0 && (status === 'idle' || status === 'loading') && (
        <output>Loading cart items...</output>
      )}

      {itemIds.length > 0 && status === 'error' && (
        <ErrorAlert
          message="Could not load cart items. Please try again."
          onRetry={() => {
            void fetchProducts();
          }}
          className={styles.error}
        />
      )}

      {itemIds.length > 0 && status === 'success' && (
        <ul className={styles.list}>
          {itemIds.map((productId) => (
            <li key={productId}>
              <CartItemRow productId={productId} product={productsById.get(productId)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
