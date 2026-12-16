import { describe, expect, it } from 'vitest';
import {
  formatTemperature,
  getWeatherDescription,
  hasSavedLocation,
  makeId,
  toSavedLocation,
  WeatherCodeToDescription,
} from './utils';
import type { SavedLocation, SearchResult } from './types';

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
  weather: { tempC: 20, code: 0, fetchedAt: 1718000000000 },
  ...overrides,
});

describe('formatTemperature', () => {
  it('formats metric temperature to rounded Celsius', () => {
    expect(formatTemperature(20, 'metric')).toBe('20 °C');
    expect(formatTemperature(20.6, 'metric')).toBe('21 °C');
    expect(formatTemperature(20.4, 'metric')).toBe('20 °C');
  });

  it('handles zero and negative metric temperatures', () => {
    expect(formatTemperature(0, 'metric')).toBe('0 °C');
    expect(formatTemperature(-5, 'metric')).toBe('-5 °C');
  });

  it('formats imperial temperature to rounded Fahrenheit', () => {
    expect(formatTemperature(20, 'imperial')).toBe('68 °F');
    expect(formatTemperature(0, 'imperial')).toBe('32 °F');
    expect(formatTemperature(100, 'imperial')).toBe('212 °F');
    expect(formatTemperature(-40, 'imperial')).toBe('-40 °F');
  });

  it('rounds imperial temperatures correctly', () => {
    expect(formatTemperature(20.6, 'imperial')).toBe('69 °F');
  });
});

describe('getWeatherDescription', () => {
  it('returns human-readable descriptions for known codes', () => {
    expect(getWeatherDescription(0)).toBe('Clear sky ☀️');
    expect(getWeatherDescription(3)).toBe('Cloudy ☁️');
    expect(getWeatherDescription(61)).toBe('Rain 🌧️');
  });

  it('returns Unknown for unrecognized codes', () => {
    expect(getWeatherDescription(999)).toBe('Unknown');
    expect(getWeatherDescription(-1)).toBe('Unknown');
  });

  it('exposes the mapping object as a source of truth', () => {
    expect(WeatherCodeToDescription[0]).toBe('Clear sky ☀️');
  });
});

describe('makeId', () => {
  it('builds a deterministic id from coordinates rounded to 4 decimals', () => {
    expect(makeId(51.5074, -0.1278)).toBe('51.5074:-0.1278');
    expect(makeId(51.50744, -0.12784)).toBe('51.5074:-0.1278');
  });

  it('produces different ids for different coordinates', () => {
    expect(makeId(51.5074, -0.1278)).not.toBe(makeId(48.8566, 2.3522));
  });
});

describe('toSavedLocation', () => {
  it('converts a search result into a persisted SavedLocation', () => {
    const result = makeResult();

    const saved = toSavedLocation(result);

    expect(saved).toEqual({
      id: '51.5074:-0.1278',
      name: 'London',
      latitude: 51.5074,
      longitude: -0.1278,
      units: 'metric',
      weather: result.weather,
      status: 'success',
    });
  });

  it('reuses the same weather reference', () => {
    const result = makeResult();

    expect(toSavedLocation(result).weather).toBe(result.weather);
  });

  it('builds id consistent with makeId', () => {
    const result = makeResult({ latitude: 40.7128, longitude: -74.006 });

    expect(toSavedLocation(result).id).toBe(makeId(40.7128, -74.006));
  });
});

describe('hasSavedLocation', () => {
  it('returns true when a location with the same id exists', () => {
    const locations = [makeLocation()];
    const result = makeResult();

    expect(hasSavedLocation(result, locations)).toBe(true);
  });

  it('returns false when the location is not in the list', () => {
    const locations = [makeLocation({ id: '48.8566:2.3522' })];

    expect(hasSavedLocation(makeResult(), locations)).toBe(false);
  });

  it('returns false for a null result', () => {
    expect(hasSavedLocation(null, [makeLocation()])).toBe(false);
  });
});
