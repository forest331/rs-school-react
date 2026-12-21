import { redirect, type LoaderFunctionArgs } from 'react-router';
import { fetchCharacters, type CharacterListResponse } from '../api/characters';

export interface CatalogLoaderData extends CharacterListResponse {
  page: number;
  search: string;
}

export async function catalogLoader({ request }: LoaderFunctionArgs): Promise<CatalogLoaderData> {
  const url = new URL(request.url);
  const rawPage = url.searchParams.get('page');
  const rawSearch = url.searchParams.get('search') ?? '';
  const search = rawSearch.trim();

  const parsedPage = Number(rawPage);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  if (rawPage !== String(page)) {
    url.searchParams.set('page', String(page));
    throw redirect(`?${url.searchParams.toString()}`);
  }

  const data = await fetchCharacters(page, search, request.signal);

  if (data.info === null && page > 1) {
    url.searchParams.set('page', '1');
    throw redirect(`?${url.searchParams.toString()}`);
  }
  return { ...data, page, search };
}
