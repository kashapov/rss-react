import { useEffect, useState } from 'react';
import { fetchCharacter, type Character } from '../api/characters.ts';

export type CharacterStatus = 'loading' | 'success' | 'error';

export type UseCharacterResult = {
  status: CharacterStatus;
  character: Character | null;
  errorMessage: string | null;
};

type Snapshot = {
  id: string;
  status: 'success' | 'error';
  character: Character | null;
  errorMessage: string | null;
};

export function useCharacter(id: string | undefined): UseCharacterResult {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const isStale = id === undefined || snapshot === null || snapshot.id !== id;

  useEffect(() => {
    if (id === undefined) {
      return;
    }

    const controller = new AbortController();

    void fetchCharacter(id, controller.signal)
      .then((character) => {
        setSnapshot({ id, status: 'success', character, errorMessage: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : 'Unknown error';
        setSnapshot({ id, status: 'error', character: null, errorMessage: message });
      });

    return () => {
      controller.abort();
    };
  }, [id]);

  if (id === undefined || isStale) {
    return { status: 'loading', character: null, errorMessage: null };
  }

  return {
    status: snapshot.status,
    character: snapshot.character,
    errorMessage: snapshot.errorMessage,
  };
}
