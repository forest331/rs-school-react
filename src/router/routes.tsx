import type { RouteObject } from 'react-router';
import { CatalogPage } from '../pages/CatalogPage';
import { AboutPage } from '../pages/AboutPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { CharacterDetails } from '../pages/CharacterDetails';
import { RootLayout } from '../layouts/RootLayout';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <CatalogPage />,
        children: [{ path: 'character/:characterId', element: <CharacterDetails /> }],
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
