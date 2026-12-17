import { CharacterList } from './CharacterList.tsx';
import { CharacterSearch } from './CharacterSearch.tsx';
import { Pagination } from './Pagination.tsx';
import catalog from './catalog.module.css';
import { useCharacters } from '../hooks/useCharacters.ts';
import layout from '../layout/AppLayout.module.css';
import ui from '../styles/ui.module.css';

type CharacterCatalogPanelProps = {
  page: number;
  search: string;
  queryString: string;
  onSearchSubmit: (nextSearch: string) => void;
  onPageChange: (nextPage: number) => void;
};

export function CharacterCatalogPanel({
  page,
  search,
  queryString,
  onSearchSubmit,
  onPageChange,
}: CharacterCatalogPanelProps) {
  const { status, characters, pageCount, totalCount, errorMessage } = useCharacters(page, search);

  return (
    <section className={layout.panel} aria-label="Character list">
      <p className={layout.eyebrow}>Catalog</p>
      <h1 className={layout.panelTitle}>Characters</h1>

      <CharacterSearch value={search} onSubmitSearch={onSearchSubmit} />

      {status === 'loading' ? (
        <output className={`${catalog.status} ${ui.muted}`}>Loading characters…</output>
      ) : null}

      {status === 'error' ? (
        <p className={`${catalog.status} ${catalog.error}`} role="alert">
          {errorMessage ?? 'Failed to load characters.'}
        </p>
      ) : null}

      {status === 'success' ? (
        <>
          <p className={`${catalog.status} ${ui.muted}`}>
            {totalCount} character{totalCount === 1 ? '' : 's'}
          </p>
          <CharacterList characters={characters} queryString={queryString} />
          <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />
        </>
      ) : null}
    </section>
  );
}
