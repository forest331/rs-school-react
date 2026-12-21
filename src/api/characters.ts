export interface Character {
  id: number;
  name: string;
  status: string;
  image: string;
  species: string;
}

export interface Info {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharacterListResponse {
  items: Character[];
  info: Info | null;
}

interface RawApiResponse {
  info: Info;
  results: Character[];
}

function isCharacter(item: unknown): item is Character {
  if (typeof item !== 'object' || item === null) {
    return false;
  }
  return (
    'id' in item &&
    typeof item.id === 'number' &&
    'name' in item &&
    typeof item.name === 'string' &&
    'status' in item &&
    typeof item.status === 'string' &&
    'image' in item &&
    typeof item.image === 'string' &&
    'species' in item &&
    typeof item.species === 'string'
  );
}

function isCharacterListResponse(data: unknown): data is RawApiResponse {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  if (!('results' in data) || !Array.isArray(data.results) || !data.results.every(isCharacter)) {
    return false;
  }
  if (!('info' in data) || typeof data.info !== 'object' || data.info === null) {
    return false;
  }
  return (
    'count' in data.info &&
    typeof data.info.count === 'number' &&
    'pages' in data.info &&
    typeof data.info.pages === 'number' &&
    'next' in data.info &&
    (typeof data.info.next === 'string' || data.info.next === null) &&
    'prev' in data.info &&
    (typeof data.info.prev === 'string' || data.info.prev === null)
  );
}

export const fetchCharacters = async (
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterListResponse> => {
  let url = `https://rickandmortyapi.com/api/character/?page=${page}`;
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    url += `&name=${encodeURIComponent(trimmedSearch)}`;
  }
  const res = await fetch(url, { signal });
  if (res.status === 404) {
    return {
      items: [],
      info: null,
    };
  }
  if (!res.ok) {
    throw new Response('API error', { status: res.status });
  }
  const data: unknown = await res.json();
  if (isCharacterListResponse(data)) {
    return {
      items: data.results,
      info: data.info,
    };
  }
  throw new Response('Invalid API response', { status: 500 });
};
