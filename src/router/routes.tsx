import type { RouteObject } from 'react-router';
import { CatalogPage } from '../pages/CatalogPage';
import { AboutPage } from '../pages/AboutPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { CharacterDetails } from '../pages/CharacterDetails';
import { RootLayout } from '../layouts/RootLayout';
import { catalogLoader, characterLoader } from './loaders';
import { CatalogError } from '../pages/CatalogError';
import { CharacterError } from '../pages/CharacterError';

function RootHydrateFallback() {
  return <output>Loading…</output>;
}

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    HydrateFallback: RootHydrateFallback,
    children: [
      {
        path: '/',
        element: <CatalogPage />,
        loader: catalogLoader,
        errorElement: <CatalogError />,
        children: [
          {
            path: 'character/:characterId',
            element: <CharacterDetails />,
            loader: characterLoader,
            errorElement: <CharacterError />,
          },
        ],
      },
      {
        path: '/about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];
