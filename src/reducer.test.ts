import { describe, expect, it } from 'vitest';
import { reducer } from './reducer';
import type { Action, SavedLocation } from './types';

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('reducer', () => {
  describe('ADD_LOCATION', () => {
    it('adds a new location to an empty list', () => {
      const state: SavedLocation[] = [];
      const location = makeLocation();

      const next = reducer(state, { type: 'ADD_LOCATION', payload: location });

      expect(next).toHaveLength(1);
      expect(next[0]).toBe(location);
      expect(state).toHaveLength(0);
      expect(next).not.toBe(state);
    });

    it('keeps the same reference when a location with the same id already exists', () => {
      const existing = makeLocation();
      const state = [existing];

      const next = reducer(state, {
        type: 'ADD_LOCATION',
        payload: makeLocation({ name: 'Another' }),
      });

      expect(next).toBe(state);
      expect(next[0]).toBe(existing);
    });

    it('appends a new location preserving the existing order', () => {
      const first = makeLocation({ id: '1', name: 'London' });
      const second = makeLocation({ id: '2', name: 'Paris' });
      const third = makeLocation({ id: '3', name: 'Berlin' });

      const next = reducer([first, second], {
        type: 'ADD_LOCATION',
        payload: third,
      });

      expect(next).toEqual([first, second, third]);
      expect(next[0]).toBe(first);
      expect(next[1]).toBe(second);
      expect(next[2]).toBe(third);
    });
  });

  describe('REMOVE_LOCATION', () => {
    it('removes a location by id without mutating the original state', () => {
      const first = makeLocation({ id: '1' });
      const second = makeLocation({ id: '2' });
      const state = [first, second];

      const next = reducer(state, {
        type: 'REMOVE_LOCATION',
        payload: { id: '1' },
      });

      expect(next).toEqual([second]);
      expect(next[0]).toBe(second);
      expect(state).toHaveLength(2);
      expect(next).not.toBe(state);
    });

    it('returns the same reference for an unknown id', () => {
      const state = [makeLocation({ id: '1' })];

      const next = reducer(state, {
        type: 'REMOVE_LOCATION',
        payload: { id: '999' },
      });

      expect(next).toBe(state);
    });
  });

  describe('FETCH_STARTED', () => {
    it('sets status to loading and clears error, keeping existing weather', () => {
      const weather = { tempC: 15, code: 0, fetchedAt: 1000 };
      const state = [
        makeLocation({ id: '1', status: 'error', error: 'boom', weather }),
        makeLocation({ id: '2' }),
      ];

      const next = reducer(state, {
        type: 'FETCH_STARTED',
        payload: { id: '1' },
      });

      expect(next[0]).toEqual({
        ...state[0],
        status: 'loading',
        error: undefined,
      });
      expect(next[0].weather).toBe(weather);
      expect(next[1]).toBe(state[1]);
      expect(next).not.toBe(state);
    });

    it('returns the same reference for an unknown id', () => {
      const state = [makeLocation({ id: '1' })];

      const next = reducer(state, {
        type: 'FETCH_STARTED',
        payload: { id: '999' },
      });

      expect(next).toBe(state);
    });
  });

  describe('FETCH_SUCCEEDED', () => {
    it('stores weather, sets success and clears error', () => {
      const weather = { tempC: 20, code: 3, fetchedAt: 2000 };
      const state = [makeLocation({ id: '1', status: 'loading', error: 'prev' })];

      const next = reducer(state, {
        type: 'FETCH_SUCCEEDED',
        payload: { id: '1', weather },
      });

      expect(next[0]).toMatchObject({
        id: '1',
        status: 'success',
        error: undefined,
        weather,
      });
      expect(next[0].weather).toBe(weather);
      expect(next).not.toBe(state);
    });

    it('returns the same reference for an unknown id', () => {
      const state = [makeLocation({ id: '1' })];

      const next = reducer(state, {
        type: 'FETCH_SUCCEEDED',
        payload: { id: '999', weather: { tempC: 1, code: 0, fetchedAt: 0 } },
      });

      expect(next).toBe(state);
    });
  });

  describe('FETCH_FAILED', () => {
    it('sets error status and message while preserving cached weather', () => {
      const weather = { tempC: 10, code: 61, fetchedAt: 3000 };
      const state = [makeLocation({ id: '1', status: 'loading', weather })];

      const next = reducer(state, {
        type: 'FETCH_FAILED',
        payload: { id: '1', error: 'Network error' },
      });

      expect(next[0]).toMatchObject({
        id: '1',
        status: 'error',
        error: 'Network error',
        weather,
      });
      expect(next[0].weather).toBe(weather);
    });

    it('sets error status on a location without weather', () => {
      const state = [makeLocation({ id: '1', status: 'idle' })];

      const next = reducer(state, {
        type: 'FETCH_FAILED',
        payload: { id: '1', error: 'City not found' },
      });

      expect(next[0].status).toBe('error');
      expect(next[0].error).toBe('City not found');
      expect(next[0].weather).toBeUndefined();
    });

    it('returns the same reference for an unknown id', () => {
      const state = [makeLocation({ id: '1' })];

      const next = reducer(state, {
        type: 'FETCH_FAILED',
        payload: { id: '999', error: 'boom' },
      });

      expect(next).toBe(state);
    });
  });

  describe('unknown action', () => {
    it('returns the same reference for an unrecognized action type', () => {
      const state = [makeLocation({ id: '1' })];

      const next = reducer(state, {
        type: 'UNKNOWN',
        payload: { id: '1' },
      } as unknown as Action);

      expect(next).toBe(state);
    });
  });
});
