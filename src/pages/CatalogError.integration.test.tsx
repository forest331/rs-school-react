import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router/routes';

describe('CatalogError integration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders CatalogError when catalogLoader fetch fails with 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('boom', { status: 500 }));

    const router = createMemoryRouter(routes, {
      initialEntries: ['/'],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {
        name: /error 500/iu,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: /return to the first page/iu,
      }),
    ).toBeInTheDocument();
  });
});
