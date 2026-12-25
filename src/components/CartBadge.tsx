import { useCartSummary } from '../hooks/useCartSummary';
import { formatPrice } from '../utils/formatPrice';
import styles from './CartBadge.module.css';

export function CartBadge() {
  const { itemCount, total, summaryStatus } = useCartSummary();

  if (summaryStatus !== 'ready') {
    const srText = summaryStatus === 'error' ? ', summary unavailable' : ', loading summary';
    return (
      <span className={styles.badge}>
        <span aria-hidden="true">—</span>
        <span className={styles.srOnly}>{srText}</span>
      </span>
    );
  }

  const formattedTotal = formatPrice(total);
  const itemLabel = itemCount === 1 ? '1 item' : `${itemCount} items`;

  return (
    <span className={styles.badge}>
      <span aria-hidden="true">
        ({itemCount}) · {formattedTotal}
      </span>
      <span className={styles.srOnly}>
        , {itemLabel}, {formattedTotal}
      </span>
    </span>
  );
}
