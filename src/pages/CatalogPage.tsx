import { Outlet } from 'react-router';

export function CatalogPage() {
  return (
    <div>
      <h1>Character Catalog</h1>
      <Outlet />
    </div>
  );
}
