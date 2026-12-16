import { useEffect } from 'react';
import { Link, Outlet, useSearchParams } from 'react-router-dom';
import layout from '../layout/AppLayout.module.css';
import ui from '../styles/ui.module.css';

/**
 * Catalog shell: list panel (Feature 3/5 next) + nested Outlet for detail (Feature 4).
 * Ensures `page` is always present in the URL (task FAQ).
 */
export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.has('page')) {
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const page = searchParams.get('page') ?? '1';
  const search = searchParams.get('search') ?? '';

  return (
    <main className={layout.main}>
      <div className={layout.catalogShell}>
        <section className={layout.panel} aria-label="Character list">
          <p className={layout.eyebrow}>Catalog</p>
          <h1 className={layout.panelTitle}>Characters</h1>
          <p className={ui.muted}>
            List + search land in the next slice. URL now: page={page}
            {search ? `, search=${search}` : ''}.
          </p>
          <p>
            <Link
              className={`${ui.button} ${ui.buttonGhost}`}
              to={{ pathname: '/character/1', search: searchParams.toString() }}
            >
              Try detail placeholder
            </Link>
          </p>
        </section>
        <aside className={layout.panel} aria-label="Character details">
          <p className={layout.eyebrow}>Details</p>
          <Outlet />
        </aside>
      </div>
    </main>
  );
}
