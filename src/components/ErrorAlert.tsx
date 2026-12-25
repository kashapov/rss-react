import ui from '../styles/ui.module.css';

interface ErrorAlertProps {
  message: string;
  onRetry: () => void;
  className?: string;
}

export function ErrorAlert({ message, onRetry, className }: ErrorAlertProps) {
  return (
    <div role="alert" className={className}>
      <p>{message}</p>
      <button type="button" className={ui.button} onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
