import { Link, useParams } from 'react-router-dom';
import type { Character } from '../api/characters.ts';
import catalog from './catalog.module.css';

type CharacterListProps = {
  characters: Character[];
  queryString: string;
};

export function CharacterList({ characters, queryString }: CharacterListProps) {
  const { id: selectedId } = useParams();

  if (characters.length === 0) {
    return <p className={catalog.status}>No characters found.</p>;
  }

  return (
    <ul className={catalog.list}>
      {characters.map((character) => {
        const isSelected = selectedId === String(character.id);
        return (
          <li key={character.id} className={catalog.listItem}>
            <Link
              className={
                isSelected ? `${catalog.listLink} ${catalog.listLinkActive}` : catalog.listLink
              }
              to={{
                pathname: `/character/${character.id}`,
                search: queryString,
              }}
              aria-current={isSelected ? 'page' : undefined}
            >
              <img className={catalog.avatar} src={character.image} alt="" width={44} height={44} />
              <span className={catalog.listMeta}>
                <span className={catalog.listName}>{character.name}</span>
                <span className={catalog.listSub}>
                  {character.status} · {character.species}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
