import { useCartStore } from '../store/cartStore';
import type { Product } from '../store/productsStore';
import ui from '../styles/ui.module.css';
import { formatPrice } from '../utils/formatPrice';
import styles from './CartItemRow.module.css';
import { QuantityControl } from './QuantityControl';

interface CartItemRowProps {
  productId: number;
  product: Product | undefined;
}

interface UnavailableCartRowProps {
  productId: number;
  onRemove: () => void;
}

function UnavailableCartRow({ productId, onRemove }: UnavailableCartRowProps) {
  return (
    <article className={styles.row}>
      <div className={styles.info}>
        <h3 className={styles.title}>Unavailable item</h3>
        <p className={styles.muted}>This product is no longer in the catalog.</p>
      </div>
      <button
        type="button"
        className={`${ui.button} ${ui.buttonGhost}`}
        aria-label={`Remove: Unavailable item #${productId}`}
        onClick={onRemove}
      >
        Remove
      </button>
    </article>
  );
}

export function CartItemRow({ productId, product }: CartItemRowProps) {
  const quantity = useCartStore((state) => state.items[productId] ?? 0);
  const addItem = useCartStore((state) => state.addItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  if (!product) {
    return <UnavailableCartRow productId={productId} onRemove={() => removeItem(productId)} />;
  }

  return (
    <article className={styles.row}>
      <img className={styles.image} src={product.image} alt={product.title} />
      <div className={styles.info}>
        <h3 className={styles.title}>{product.title}</h3>
        <p className={styles.price}>{formatPrice(product.price)}</p>
      </div>
      <div className={styles.actions}>
        <QuantityControl
          quantity={quantity}
          productTitle={product.title}
          onDecrease={() => setQuantity(productId, quantity - 1)}
          onIncrease={() => addItem(productId)}
        />
        <button
          type="button"
          className={`${ui.button} ${ui.buttonGhost}`}
          aria-label={`Remove: ${product.title}`}
          onClick={() => removeItem(productId)}
        >
          Remove
        </button>
      </div>
    </article>
  );
}
