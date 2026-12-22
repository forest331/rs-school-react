import { render, screen } from '@testing-library/react';
import type { Character } from '../api/characters';
import { MemoryRouter } from 'react-router';
import { CharacterList } from './CharacterList';

const mockCharacters: Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    image: 'https://rickandmortyapi.com',
  },
];

describe('CharacterList', () => {
  it('renders character items', () => {
    render(
      <MemoryRouter>
        <CharacterList items={mockCharacters} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
  });
  it('shows empty message', () => {
    render(
      <MemoryRouter>
        <CharacterList items={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByText('No characters found')).toBeInTheDocument();
  });
  it('resolves absolute character path with query from nested route', () => {
    render(
      <MemoryRouter initialEntries={['/character/5?page=2&search=rick']}>
        <CharacterList items={mockCharacters} />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: /Rick Sanchez/iu });
    expect(link).toHaveAttribute('href', '/character/1?page=2&search=rick');
  });
});
