import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRefetchSavedLocations } from './useRefetchSavedLocations';
import { fetchCurrentWeather } from '../api';
import type { SavedLocation } from '../types';

vi.mock('../api', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const fetchMock = vi.mocked(fetchCurrentWeather);

const weather = { tempC: 20, code: 0, fetchedAt: 1718000000000 };

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'loading',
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
  fetchMock.mockReset();
});

describe('useRefetchSavedLocations', () => {
  it('fetches weather for a loading location and dispatches success', async () => {
    fetchMock.mockResolvedValueOnce(weather);
    const dispatch = vi.fn();

    renderHook(() => useRefetchSavedLocations([makeLocation()], dispatch));

    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_SUCCEEDED',
        payload: { id: '1', weather },
      }),
    );
  });

  it('does not fetch for idle, success or error locations', async () => {
    const dispatch = vi.fn();

    renderHook(() =>
      useRefetchSavedLocations(
        [
          makeLocation({ id: '1', status: 'idle' }),
          makeLocation({ id: '2', status: 'success' }),
          makeLocation({ id: '3', status: 'error', error: 'boom' }),
        ],
        dispatch,
      ),
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('dispatches failure with the error message when fetch rejects', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network error'));
    const dispatch = vi.fn();

    renderHook(() => useRefetchSavedLocations([makeLocation()], dispatch));

    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_FAILED',
        payload: { id: '1', error: 'Network error' },
      }),
    );
  });

  it('uses a fallback message for non-Error rejections', async () => {
    fetchMock.mockRejectedValueOnce('boom');
    const dispatch = vi.fn();

    renderHook(() => useRefetchSavedLocations([makeLocation()], dispatch));

    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_FAILED',
        payload: { id: '1', error: 'Failed to fetch weather' },
      }),
    );
  });

  it('ignores AbortError and does not dispatch failure', async () => {
    fetchMock.mockRejectedValueOnce(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    const dispatch = vi.fn();

    renderHook(() => useRefetchSavedLocations([makeLocation()], dispatch));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    await act(async () => {
      await Promise.resolve();
    });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('cancels an in-flight request for a given id', async () => {
    const pending = deferred<typeof weather>();
    let receivedSignal: AbortSignal | undefined;

    fetchMock.mockImplementation((_lat, _lon, signal) => {
      receivedSignal = signal;
      return pending.promise;
    });
    const dispatch = vi.fn();

    const { result } = renderHook(() => useRefetchSavedLocations([makeLocation()], dispatch));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    act(() => {
      result.current.cancel('1');
    });

    expect(receivedSignal?.aborted).toBe(true);

    await act(async () => {
      pending.resolve(weather);
      await pending.promise;
    });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('aborts a request when its location is removed from the list', async () => {
    const pending = deferred<typeof weather>();
    let receivedSignal: AbortSignal | undefined;

    fetchMock.mockImplementation((_lat, _lon, signal) => {
      receivedSignal = signal;
      return pending.promise;
    });
    const dispatch = vi.fn();
    const location = makeLocation();

    const { rerender } = renderHook(
      ({ locations }) => useRefetchSavedLocations(locations, dispatch),
      { initialProps: { locations: [location] } },
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    await act(() => {
      rerender({ locations: [] });
    });
    expect(receivedSignal?.aborted).toBe(true);
  });

  it('aborts all active requests on unmount', async () => {
    const pending = deferred<typeof weather>();
    let receivedSignal: AbortSignal | undefined;

    fetchMock.mockImplementation((_lat, _lon, signal) => {
      receivedSignal = signal;
      return pending.promise;
    });
    const dispatch = vi.fn();

    const { unmount } = renderHook(() => useRefetchSavedLocations([makeLocation()], dispatch));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    unmount();

    expect(receivedSignal?.aborted).toBe(true);
  });
});
