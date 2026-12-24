import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { Pagination } from './Pagination';

function LocationSearchDisplay() {
  const { search } = useLocation();
  return <div data-testid="location-search">{search}</div>;
}

describe('Pagination', () => {
  it('updates URL search params to page=2 when Next is clicked', async () => {
    const user = userEvent.setup();

    const mockInfo = {
      count: 40,
      pages: 2,
      next: 'https://rickandmortyapi.com',
      prev: null,
    };

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <>
              <Pagination info={mockInfo} page={1} />
              <LocationSearchDisplay />
            </>
          ),
        },
      ],
      { initialEntries: ['/?page=1'] },
    );

    render(<RouterProvider router={router} />);

    const prevButton = screen.getByRole('button', { name: /prev/iu });
    expect(prevButton).toBeDisabled();

    const nextButton = screen.getByRole('button', { name: /next/iu });
    expect(nextButton).toBeEnabled();
    await user.click(nextButton);

    expect(screen.getByTestId('location-search')).toHaveTextContent('?page=2');
  });
});
