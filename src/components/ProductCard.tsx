import { useCartStore } from '../store/cartStore';
import type { Product } from '../store/productsStore';
import ui from '../styles/ui.module.css';
import { formatPrice } from '../utils/formatPrice';
import styles from './ProductCard.module.css';
import { QuantityControl } from './QuantityControl';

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
      <p className={styles.price}>{formatPrice(product.price)}</p>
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
        <QuantityControl
          quantity={quantity}
          productTitle={product.title}
          onDecrease={() => setQuantity(product.id, quantity - 1)}
          onIncrease={() => addItem(product.id)}
          className={styles.controls}
        />
      )}
    </article>
  );
}
