const API_BASE = 'https://rickandmortyapi.com/api';

export type Character = {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
};

export type CharactersPage = {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
};

export type CharactersQuery = {
  page: number;
  name: string;
  signal?: AbortSignal;
};

export async function fetchCharacters({
  page,
  name,
  signal,
}: CharactersQuery): Promise<CharactersPage> {
  const params = new URLSearchParams({ page: String(page) });
  const trimmed = name.trim();
  if (trimmed) {
    params.set('name', trimmed);
  }

  const response = await fetch(`${API_BASE}/character?${params}`, { signal });

  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!response.ok) {
    throw new Error(`Failed to load characters (${response.status})`);
  }

  return (await response.json()) as CharactersPage;
}

export async function fetchCharacter(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_BASE}/character/${id}`, { signal });

  if (!response.ok) {
    throw new Error(`Failed to load character ${id} (${response.status})`);
  }

  return (await response.json()) as Character;
}
