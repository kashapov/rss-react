import { useCartStore } from '../store/cartStore';
import type { Product } from '../store/productsStore';
import ui from '../styles/ui.module.css';
import styles from './ProductCard.module.css';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const quantity = useCartStore((state) => state.items[product.id] ?? 0);
  const addItem = useCartStore((state) => state.addItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  return (
    <article className={styles.card}>
      <img className={styles.image} src={product.image} alt={product.title} />
      <h3 className={styles.title}>{product.title}</h3>
      <p className={styles.price}>{priceFormatter.format(product.price)}</p>
      {quantity === 0 ? (
        <button
          type="button"
          className={`${ui.button} ${styles.addButton}`}
          aria-label={`Add to cart: ${product.title}`}
          onClick={() => addItem(product.id)}
        >
          Add to cart
        </button>
      ) : (
        <div className={styles.controls}>
          <button
            type="button"
            className={`${ui.button} ${ui.buttonGhost}`}
            aria-label={`Decrease quantity: ${product.title}`}
            onClick={() => setQuantity(product.id, quantity - 1)}
          >
            -
          </button>
          <span className={styles.quantity} aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            className={`${ui.button} ${ui.buttonGhost}`}
            aria-label={`Increase quantity: ${product.title}`}
            onClick={() => addItem(product.id)}
          >
            +
          </button>
        </div>
      )}
    </article>
  );
}
