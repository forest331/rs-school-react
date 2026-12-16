import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSavedLocations } from './useSavedLocations';
import type { SavedLocation, SearchResult } from '../types';

const mocks = vi.hoisted(() => ({
  locations: [] as SavedLocation[],
  setValue: vi.fn(),
  cancel: vi.fn(),
  storageError: null as Error | null,
}));

vi.mock('./useLocalStorage', () => ({
  useLocalStorage: () => ({
    value: mocks.locations,
    setValue: mocks.setValue,
    error: mocks.storageError,
  }),
}));

vi.mock('./useRefetchSavedLocations', () => ({
  useRefetchSavedLocations: () => ({ cancel: mocks.cancel }),
}));

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '51.5074:-0.1278',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

const makeResult = (overrides: Partial<SearchResult> = {}): SearchResult => ({
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  weather: { tempC: 20, code: 0, fetchedAt: 1 },
  ...overrides,
});

beforeEach(() => {
  mocks.locations = [];
  mocks.storageError = null;
  mocks.setValue.mockReset();
  mocks.cancel.mockReset();
  mocks.setValue.mockImplementation((updater: unknown) => {
    mocks.locations =
      typeof updater === 'function'
        ? (updater as (prev: SavedLocation[]) => SavedLocation[])(mocks.locations)
        : (updater as SavedLocation[]);
  });
});

describe('useSavedLocations', () => {
  it('returns the persisted locations and storage error', () => {
    const error = new Error('storage broke');
    mocks.locations = [makeLocation()];
    mocks.storageError = error;

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([makeLocation()]);
    expect(result.current.storageError).toBe(error);
  });

  it('adds a location converted from a search result', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(makeResult());
    });

    expect(mocks.locations).toHaveLength(1);
    expect(mocks.locations[0]).toMatchObject({
      id: '51.5074:-0.1278',
      name: 'London',
      status: 'success',
    });
  });

  it('removes a location and cancels its in-flight request', () => {
    mocks.locations = [makeLocation({ id: '1' }), makeLocation({ id: '2' })];
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.removeLocation('1');
    });

    expect(mocks.cancel).toHaveBeenCalledWith('1');
    expect(mocks.locations).toEqual([makeLocation({ id: '2' })]);
  });

  it('marks a location as loading when refresh is requested', () => {
    mocks.locations = [makeLocation({ id: '1', status: 'error', error: 'boom' })];
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.refreshLocation('1');
    });

    expect(mocks.locations[0].status).toBe('loading');
    expect(mocks.locations[0].error).toBeUndefined();
  });

  it('reports whether a result is already saved', () => {
    mocks.locations = [makeLocation()];
    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.isLocationSaved(makeResult())).toBe(true);
    expect(
      result.current.isLocationSaved(makeResult({ latitude: 48.8566, longitude: 2.3522 })),
    ).toBe(false);
    expect(result.current.isLocationSaved(null)).toBe(false);
  });
});
