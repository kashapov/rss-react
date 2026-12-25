import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useProductsStore } from '../store/productsStore';
import { CartBadge } from './CartBadge';
import styles from './Layout.module.css';
import { ThemeToggle } from './ThemeToggle';

function getNavLinkClassName({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;
}

export function Layout() {
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.title}>Mini-shop</h1>
          <div className={styles.actions}>
            <nav className={styles.nav} aria-label="Main navigation">
              <NavLink to="/" end className={getNavLinkClassName}>
                Catalog
              </NavLink>
              <NavLink to="/cart" className={getNavLinkClassName}>
                Cart
                <CartBadge />
              </NavLink>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
