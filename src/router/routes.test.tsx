import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes';
import { render, screen } from '@testing-library/react';

// function createJsonResponse(data: unknown, status = 200): Response {
//   return new Response(JSON.stringify(data), {
//     status,
//     headers: { "Content-type": 'application/json"' },
//   });
// }

describe('routes', () => {
  it('renders Character Catalog on /', () => {
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={memoryRouter} />);
    expect(screen.getByRole('heading', { name: /Character Catalog/iu })).toBeInTheDocument();
  });
  it('renders 404 on unknown route', () => {
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/unknown'],
    });
    render(<RouterProvider router={memoryRouter} />);
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
