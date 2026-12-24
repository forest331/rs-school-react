import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { SearchForm } from './SearchForm';

function LocationSearchDisplay() {
  const { search } = useLocation();
  return <div data-testid="location-search">{search}</div>;
}

describe('SearchForm', () => {
  it('updates URL search params with search query and resets page to 1 on submit', async () => {
    const user = userEvent.setup();

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <>
              <SearchForm />
              <LocationSearchDisplay />
            </>
          ),
        },
      ],
      { initialEntries: ['/?page=2'] },
    );

    render(<RouterProvider router={router} />);

    const input = screen.getByRole('searchbox');

    await user.type(input, 'rick{Enter}');

    const rawSearch = screen.getByTestId('location-search').textContent ?? '';
    const params = new URLSearchParams(rawSearch);

    expect(params.get('search')).toBe('rick');
    expect(params.get('page')).toBe('1');
  });
});
