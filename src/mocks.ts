import type { SearchResult, SavedLocation, Status } from './types';

export const mockSearchResult: SearchResult = {
  name: 'New York',
  latitude: 40.7128,
  longitude: -74.006,
  units: 'metric',
  weather: {
    tempC: 20,
    code: 0,
    fetchedAt: 1718000000000,
  },
};

export const mockSavedLocations: SavedLocation[] = [
  {
    id: '1',
    name: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    units: 'metric',
    weather: {
      tempC: 20,
      code: 61,
      fetchedAt: 1718000000000,
    },
    status: 'success',
  },
  {
    id: '2',
    name: 'Los Angeles',
    latitude: 34.0522,
    longitude: -118.2437,
    units: 'metric',
    weather: {
      tempC: 25,
      code: 0,
      fetchedAt: 1718000000000,
    },
    status: 'loading',
  },
  {
    id: '3',
    name: 'Chicago',
    latitude: 41.8781,
    longitude: -87.6298,
    units: 'metric',
    weather: {
      tempC: 15,
      code: 3,
      fetchedAt: 1718000000000,
    },
    status: 'error',
    error: 'Failed to fetch weather data',
  },
  {
    id: '4',
    name: 'Houston',
    latitude: 29.7604,
    longitude: -95.3698,
    units: 'metric',
    status: 'idle',
  },
  {
    id: '5',
    name: 'Phoenix',
    latitude: 33.4484,
    longitude: -112.074,
    units: 'metric',
    status: 'error',
  },
];

export type SearchStatusFixture = {
  status: Status;
  error?: string;
};

export const mockSearchStatus: Record<Status, SearchStatusFixture> = {
  idle: { status: 'idle' },
  loading: { status: 'loading' },
  success: { status: 'success' },
  error: { status: 'error', error: 'Failed to fetch weather data' },
};
