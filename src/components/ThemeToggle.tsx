import { useTheme } from '../context/ThemeContext';
import uiStyles from '../styles/ui.module.css';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
  const icon = theme === 'light' ? '☾' : '☀';

  return (
    <button
      type="button"
      className={`${uiStyles.button} ${uiStyles.buttonGhost} ${styles.toggle}`}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  );
}
