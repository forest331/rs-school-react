import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router/routes';

const mockListResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com' },
      location: {
        name: 'Citadel of Ricks',
        url: 'https://rickandmortyapi.com',
      },
      image: 'https://rickandmortyapi.com',
      episode: ['https://rickandmortyapi.com'],
      url: 'https://rickandmortyapi.com',
      created: '2017-11-04T18:48:46.250Z',
    },
  ],
};

const mockCharacter5 = {
  id: 5,
  name: 'Jerry Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com' },
  location: {
    name: 'Earth (Replacement Dimension)',
    url: 'https://rickandmortyapi.com',
  },
  image: 'https://rickandmortyapi.com',
  episode: ['https://rickandmortyapi.com'],
  url: 'https://rickandmortyapi.com',
  created: '2017-11-04T19:26:56.301Z',
};

describe('CharacterDetails integration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders detail on /character/5 with mocked API', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url.endsWith('/api/character/5')) {
        return Promise.resolve(
          new Response(JSON.stringify(mockCharacter5), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      }

      return Promise.resolve(
        new Response(JSON.stringify(mockListResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    });

    const router = createMemoryRouter(routes, {
      initialEntries: ['/character/5'],
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Earth (C-137)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /close/iu })).toBeInTheDocument();
  });

  it('renders CharacterError on /character/999 (API 404)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (url.endsWith('/api/character/999')) {
        return Promise.resolve(
          new Response(JSON.stringify({ error: 'Character not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      }

      return Promise.resolve(
        new Response(JSON.stringify(mockListResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    });

    const router = createMemoryRouter(routes, {
      initialEntries: ['/character/999'],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: /character not found/iu }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to list/iu })).toBeInTheDocument();
  });
});
