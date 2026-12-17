import { NavLink, Outlet } from 'react-router-dom';
import styles from './AppLayout.module.css';

export function AppLayout() {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <p className={styles.brand}>Character Catalog</p>
        <nav className={styles.nav} aria-label="Main">
          <NavLink to="/?page=1" end className={navClassName}>
            Home
          </NavLink>
          <NavLink to="/about" className={navClassName}>
            About
          </NavLink>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}

function navClassName({ isActive }: { isActive: boolean }): string {
  return isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;
}
