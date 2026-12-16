import { useCallback, useEffect, useRef } from 'react';
import type { Action, SavedLocation } from '../types';
import { fetchCurrentWeather } from '../api';

interface UseRefetchSavedLocationsResult {
  cancel: (id: string) => void;
}

async function loadWeatherForLocation(
  loc: SavedLocation,
  controller: AbortController,
  dispatch: (action: Action) => void,
  controllers: Map<string, AbortController>,
) {
  const { signal } = controller;
  try {
    const weather = await fetchCurrentWeather(loc.latitude, loc.longitude, signal);
    if (signal.aborted || controllers.get(loc.id) !== controller) return;
    dispatch({ type: 'FETCH_SUCCEEDED', payload: { id: loc.id, weather } });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return;
    if (signal.aborted || controllers.get(loc.id) !== controller) return;
    const message = err instanceof Error ? err.message : 'Failed to fetch weather';
    dispatch({ type: 'FETCH_FAILED', payload: { id: loc.id, error: message } });
  } finally {
    if (controllers.get(loc.id) === controller) controllers.delete(loc.id);
  }
}

export function useRefetchSavedLocations(
  locations: SavedLocation[],
  dispatch: (action: Action) => void,
): UseRefetchSavedLocationsResult {
  const controllers = useRef(new Map<string, AbortController>());
  const cancel = useCallback((id: string) => {
    const controller = controllers.current.get(id);
    if (controller) {
      controller.abort();
      controllers.current.delete(id);
    }
  }, []);
  useEffect(() => {
    const activeIds = new Set(locations.map((loc) => loc.id));
    for (const [id, controller] of controllers.current.entries()) {
      if (!activeIds.has(id)) {
        controller.abort();
        controllers.current.delete(id);
      }
    }
    for (const loc of locations) {
      if (loc.status === 'loading' && !controllers.current.has(loc.id)) {
        const controller = new AbortController();
        controllers.current.set(loc.id, controller);
        void loadWeatherForLocation(loc, controller, dispatch, controllers.current);
      }
    }
  }, [locations, dispatch]);
  useEffect(() => {
    const map = controllers.current;
    return () => {
      for (const controller of map.values()) {
        controller.abort();
      }
      map.clear();
    };
  }, []);
  return { cancel };
}
