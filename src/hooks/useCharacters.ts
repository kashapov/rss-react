import { useEffect, useState } from 'react';
import { fetchCharacters, type Character, type CharactersPage } from '../api/characters.ts';

export type CharactersStatus = 'loading' | 'success' | 'error';

export type UseCharactersResult = {
  status: CharactersStatus;
  characters: Character[];
  pageCount: number;
  totalCount: number;
  errorMessage: string | null;
};

type Snapshot = {
  page: number;
  name: string;
  status: 'success' | 'error';
  data: CharactersPage | null;
  errorMessage: string | null;
};

function toResult(snapshot: Snapshot): UseCharactersResult {
  return {
    status: snapshot.status,
    characters: snapshot.data?.results ?? [],
    pageCount: snapshot.data?.info.pages ?? 0,
    totalCount: snapshot.data?.info.count ?? 0,
    errorMessage: snapshot.errorMessage,
  };
}

export function useCharacters(page: number, name: string): UseCharactersResult {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const isStale = snapshot === null || snapshot.page !== page || snapshot.name !== name;

  useEffect(() => {
    const controller = new AbortController();

    void fetchCharacters({ page, name, signal: controller.signal })
      .then((data) => {
        setSnapshot({ page, name, status: 'success', data, errorMessage: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : 'Unknown error';
        setSnapshot({ page, name, status: 'error', data: null, errorMessage: message });
      });

    return () => {
      controller.abort();
    };
  }, [page, name]);

  if (isStale) {
    return {
      status: 'loading',
      characters: [],
      pageCount: 0,
      totalCount: 0,
      errorMessage: null,
    };
  }

  return toResult(snapshot);
}
