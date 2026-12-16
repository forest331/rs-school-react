import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWeatherSearch } from './useWeatherSearch';
import { searchWeatherByCity } from '../api';
import type { SearchResult } from '../types';

vi.mock('../api', () => ({
  searchWeatherByCity: vi.fn(),
}));

const searchMock = vi.mocked(searchWeatherByCity);

const weather = { tempC: 20, code: 0, fetchedAt: 1718000000000 };

const makeResult = (overrides: Partial<SearchResult> = {}): SearchResult => ({
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  weather,
  ...overrides,
});

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

beforeEach(() => {
  searchMock.mockReset();
});

describe('useWeatherSearch', () => {
  it('starts idle with no result and no error', () => {
    const { result } = renderHook(() => useWeatherSearch());

    expect(result.current.status).toBe('idle');
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('does nothing for an empty or whitespace query', () => {
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('   ', 'metric');
    });

    expect(searchMock).not.toHaveBeenCalled();
    expect(result.current.status).toBe('idle');
  });

  it('sets loading and then success on a successful search', async () => {
    const pending = deferred<SearchResult>();
    searchMock.mockImplementationOnce(() => pending.promise);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('London', 'metric');
    });

    expect(result.current.status).toBe('loading');

    const expected = makeResult();

    await act(async () => {
      pending.resolve(expected);
      await pending.promise;
    });

    expect(result.current.status).toBe('success');
    expect(result.current.result).toEqual(expected);
    expect(result.current.error).toBeNull();
  });

  it('passes trimmed city and chosen units to the api', async () => {
    searchMock.mockResolvedValueOnce(makeResult({ units: 'imperial' }));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('  London  ', 'imperial');
    });

    await waitFor(() => expect(result.current.status).toBe('success'));

    expect(searchMock).toHaveBeenCalledWith('London', 'imperial', expect.any(AbortSignal));
    expect(result.current.result?.units).toBe('imperial');
  });

  it('sets error status with the message from a rejected API call', async () => {
    searchMock.mockRejectedValueOnce(new Error('City not found'));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Nowhere', 'metric');
    });

    await waitFor(() => expect(result.current.status).toBe('error'));

    expect(result.current.error).toBe('City not found');
    expect(result.current.result).toBeNull();
  });

  it('uses a fallback message when a non-Error is rejected', async () => {
    searchMock.mockRejectedValueOnce('boom');

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('London', 'metric');
    });

    await waitFor(() => expect(result.current.status).toBe('error'));

    expect(result.current.error).toBe('Failed to load weather');
  });

  it('ignores AbortError and does not treat it as a user-visible error', async () => {
    searchMock.mockRejectedValueOnce(Object.assign(new Error('aborted'), { name: 'AbortError' }));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('London', 'metric');
    });

    await waitFor(() => expect(searchMock).toHaveBeenCalled());

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.status).toBe('loading');
  });

  it('ignores a stale response when a newer search was started', async () => {
    const first = deferred<SearchResult>();

    searchMock
      .mockImplementationOnce(() => first.promise)
      .mockResolvedValueOnce(makeResult({ name: 'Paris', latitude: 48.8566, longitude: 2.3522 }));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('London', 'metric');
    });

    await waitFor(() => expect(searchMock).toHaveBeenCalledTimes(1));

    act(() => {
      result.current.search('Paris', 'metric');
    });

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.result?.name).toBe('Paris');

    await act(async () => {
      first.resolve(makeResult({ name: 'London' }));
      await first.promise;
    });

    await waitFor(() => expect(result.current.result?.name).toBe('Paris'));
  });
});
