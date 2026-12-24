import { Outlet, useLoaderData, useNavigation } from 'react-router';
import type { catalogLoader } from '../router/loaders';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';

export function CatalogPage() {
  const { items, info, page } = useLoaderData<typeof catalogLoader>();
  const navigation = useNavigation();
  const isLoading = navigation.state !== 'idle';

  return (
    <div>
      <h1>Character Catalog</h1>
      <SearchForm />
      {isLoading && <output>Loading…</output>}
      <CharacterList items={items} />
      <Pagination info={info} page={page} />
      <Outlet />
    </div>
  );
}
