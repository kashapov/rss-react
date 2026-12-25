import ui from '../styles/ui.module.css';
import styles from './QuantityControl.module.css';

interface QuantityControlProps {
  quantity: number;
  productTitle: string;
  onDecrease: () => void;
  onIncrease: () => void;
  className?: string;
}

export function QuantityControl({
  quantity,
  productTitle,
  onDecrease,
  onIncrease,
  className,
}: QuantityControlProps) {
  return (
    <div className={className ? `${styles.controls} ${className}` : styles.controls}>
      <button
        type="button"
        className={`${ui.button} ${ui.buttonGhost}`}
        aria-label={`Decrease quantity: ${productTitle}`}
        onClick={onDecrease}
      >
        -
      </button>
      <span className={styles.quantity} aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className={`${ui.button} ${ui.buttonGhost}`}
        aria-label={`Increase quantity: ${productTitle}`}
        onClick={onIncrease}
      >
        +
      </button>
    </div>
  );
}
