import type { SavedLocation, SearchResult, Action } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { reducer } from '../reducer';
import { hasSavedLocation, toSavedLocation } from '../utils';
import { useCallback } from 'react';
import { useRefetchSavedLocations } from './useRefetchSavedLocations';

export interface UseSavedLocationsResult {
  locations: SavedLocation[];
  storageError: Error | null;
  addLocation: (result: SearchResult) => void;
  removeLocation: (id: string) => void;
  refreshLocation: (id: string) => void;
  isLocationSaved: (result: SearchResult | null) => boolean;
}

export const useSavedLocations = (): UseSavedLocationsResult => {
  const {
    value: locations,
    setValue: setLocations,
    error: storageError,
  } = useLocalStorage<SavedLocation[]>('savedLocations', []);

  const dispatch = useCallback(
    (action: Action) => {
      setLocations((prev) => reducer(prev, action));
    },
    [setLocations],
  );
  const { cancel } = useRefetchSavedLocations(locations, dispatch);

  const addLocation = (result: SearchResult) => {
    dispatch({
      type: 'ADD_LOCATION',
      payload: toSavedLocation(result),
    });
  };

  const removeLocation = (id: string) => {
    cancel(id);
    dispatch({
      type: 'REMOVE_LOCATION',
      payload: { id },
    });
  };

  const refreshLocation = (id: string) => {
    dispatch({
      type: 'FETCH_STARTED',
      payload: { id },
    });
  };

  const isLocationSaved = (result: SearchResult | null): boolean =>
    hasSavedLocation(result, locations);

  return {
    locations,
    storageError,
    addLocation,
    removeLocation,
    refreshLocation,
    isLocationSaved,
  };
};
