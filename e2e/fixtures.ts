import type { Character, CharacterDetail, Info } from '../src/api/characters';

export interface RawApiResponse {
  info: Info;
  results: Character[];
}

export const mockMorty: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com',
};

export const mockJerry: Character = {
  id: 6,
  name: 'Jerry Smith',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com',
};

export const mockSummer: Character = {
  id: 3,
  name: 'Summer Smith',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com',
};

export const mockBeth: Character = {
  id: 4,
  name: 'Beth Smith',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com',
};

export const mockCharacterDetail5: CharacterDetail = {
  id: 5,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
  image: 'https://rickandmortyapi.com',
  episode: ['https://rickandmortyapi.com'],
};

const mockRickListItem: Character = {
  id: 5,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com',
};

export const mockListPage1: RawApiResponse = {
  info: {
    count: 4,
    pages: 2,
    next: 'https://rickandmortyapi.com',
    prev: null,
  },
  results: [mockMorty, mockJerry],
};

export const mockListPage2: RawApiResponse = {
  info: {
    count: 4,
    pages: 2,
    next: null,
    prev: 'https://rickandmortyapi.com',
  },
  results: [mockSummer, mockBeth],
};

export const mockSearchRick: RawApiResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [mockRickListItem],
};

export const mockCharactersById: Record<number, CharacterDetail> = {
  5: mockCharacterDetail5,
};
