import { useEffect } from 'react';
import { Outlet, useSearchParams } from 'react-router-dom';
import { CharacterCatalogPanel } from '../components/CharacterCatalogPanel.tsx';
import layout from '../layout/AppLayout.module.css';
import { buildCatalogSearch, parsePageParam } from '../utils/catalogSearchParams.ts';

/** Catalog shell: URL-synced list/search + nested Outlet for detail. */
export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePageParam(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';
  const queryString = buildCatalogSearch(page, search);

  useEffect(() => {
    const rawPage = searchParams.get('page');
    if (rawPage === String(page) && rawPage !== null) {
      return;
    }
    setSearchParams(buildCatalogSearch(page, search), { replace: true });
  }, [page, search, searchParams, setSearchParams]);

  function updateCatalog(nextPage: number, nextSearch: string) {
    setSearchParams(buildCatalogSearch(nextPage, nextSearch));
  }

  return (
    <main className={layout.main}>
      <div className={layout.catalogShell}>
        <CharacterCatalogPanel
          page={page}
          search={search}
          queryString={queryString}
          onSearchSubmit={(nextSearch) => {
            updateCatalog(1, nextSearch);
          }}
          onPageChange={(nextPage) => {
            updateCatalog(nextPage, search);
          }}
        />
        <aside className={layout.panel} aria-label="Character details">
          <p className={layout.eyebrow}>Details</p>
          <Outlet />
        </aside>
      </div>
    </main>
  );
}
