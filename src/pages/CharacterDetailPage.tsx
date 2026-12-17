import { Link, useParams, useSearchParams } from 'react-router-dom';
import catalog from '../components/catalog.module.css';
import { useCharacter } from '../hooks/useCharacter.ts';
import layout from '../layout/AppLayout.module.css';
import ui from '../styles/ui.module.css';

/** Detail pane beside the list — loaded from `/character/:id`. */
export function CharacterDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { status, character, errorMessage } = useCharacter(id);

  const closeTo = {
    pathname: '/',
    search: searchParams.toString(),
  };

  return (
    <div>
      {status === 'loading' ? (
        <output className={`${catalog.status} ${ui.muted}`}>Loading character…</output>
      ) : null}

      {status === 'error' ? (
        <p className={`${catalog.status} ${catalog.error}`} role="alert">
          {errorMessage ?? 'Failed to load character.'}
        </p>
      ) : null}

      {status === 'success' && character ? (
        <>
          <h2 className={layout.panelTitle}>{character.name}</h2>
          <img
            className={catalog.detailHero}
            src={character.image}
            alt={character.name}
            width={224}
            height={224}
          />
          <p className={catalog.detailMeta}>Status: {character.status}</p>
          <p className={catalog.detailMeta}>Species: {character.species}</p>
        </>
      ) : null}

      <p className={catalog.detailActions}>
        <Link className={`${ui.button} ${ui.buttonGhost}`} to={closeTo}>
          Close
        </Link>
      </p>
    </div>
  );
}
