import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearCharactersCache } from '../api/characters';

function createJsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const mockValidApiResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com',
    },
  ],
};

describe('routes', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    clearCharactersCache();
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue(createJsonResponse(mockValidApiResponse, 200));
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders Character Catalog on /', async () => {
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={memoryRouter} />);

    expect(await screen.findByRole('heading', { name: /Character Catalog/iu })).toBeInTheDocument();
    expect(memoryRouter.state.location.search).toBe('?page=1');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('page=1');
  });

  it('renders 404 on unknown route', () => {
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/unknown'],
    });
    render(<RouterProvider router={memoryRouter} />);
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });

  it('redirects /?page=abc to /?page=1 with single fetch', async () => {
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/?page=abc'],
    });
    render(<RouterProvider router={memoryRouter} />);

    await waitFor(() => {
      expect(memoryRouter.state.location.search).toBe('?page=1');
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('page=1');
  });

  it('redirects out-of-range page /?page=999 to /?page=1', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse({ error: 'Not found' }, 404))
      .mockResolvedValueOnce(createJsonResponse(mockValidApiResponse, 200));

    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/?page=999'],
    });
    render(<RouterProvider router={memoryRouter} />);

    await waitFor(() => {
      expect(memoryRouter.state.location.search).toBe('?page=1');
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toContain('page=999');
    expect(fetchMock.mock.calls[1][0]).toContain('page=1');
  });
});
