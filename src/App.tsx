import styles from './App.module.css';
import { CatalogPage } from './pages/CatalogPage';

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mini-shop</h1>
      </header>
      <main>
        <CatalogPage />
      </main>
    </div>
  );
}
