export interface Character {
  id: number;
  name: string;
  status: string;
  image: string;
  species: string;
}

export interface CharacterDetail extends Character {
  gender: string;
  origin: { name: string };
  location: { name: string };
  episode: string[];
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

function hasNameField(value: unknown): value is { name: string } {
  return (
    typeof value === 'object' && value !== null && 'name' in value && typeof value.name === 'string'
  );
}

export function isCharacterDetail(item: unknown): item is CharacterDetail {
  if (!isCharacter(item)) {
    return false;
  }

  return (
    'gender' in item &&
    typeof item.gender === 'string' &&
    'origin' in item &&
    hasNameField(item.origin) &&
    'location' in item &&
    hasNameField(item.location) &&
    'episode' in item &&
    Array.isArray(item.episode) &&
    item.episode.every((ep) => typeof ep === 'string')
  );
}

export function isCharacterListResponse(data: unknown): data is RawApiResponse {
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

const cache = new Map<string, CharacterListResponse>();

export function clearCharactersCache() {
  cache.clear();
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
  const cached = cache.get(url);
  if (cached) return cached;
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Response('Network error', { status: 503 });
  }

  if (res.status === 404) {
    return {
      items: [],
      info: null,
    };
  }
  if (res.status === 429) {
    throw new Response('Too many requests', { status: 429 });
  }
  if (!res.ok) {
    throw new Response('API error', { status: res.status });
  }
  const data: unknown = await res.json();
  if (isCharacterListResponse(data)) {
    const result: CharacterListResponse = {
      items: data.results,
      info: data.info,
    };
    cache.set(url, result);
    return result;
  }
  throw new Response('Invalid API response', { status: 500 });
};

export async function fetchCharacter(id: number, signal: AbortSignal): Promise<CharacterDetail> {
  let res: Response;
  try {
    res = await fetch(`https://rickandmortyapi.com/api/character/${id}`, {
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Response('Network error', { status: 503 });
  }

  if (res.status === 404) {
    throw new Response('Character not found', { status: 404 });
  }
  if (res.status === 429) {
    throw new Response('Too many requests', { status: 429 });
  }
  if (!res.ok) {
    throw new Response('API error', { status: res.status });
  }

  const data: unknown = await res.json();
  if (isCharacterDetail(data)) return data;
  throw new Response('Invalid API response', { status: 500 });
}
