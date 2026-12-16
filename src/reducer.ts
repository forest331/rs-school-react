import type { Action, SavedLocation } from './types';

export function reducer(state: SavedLocation[], action: Action): SavedLocation[] {
  if (action.type !== 'ADD_LOCATION' && !state.some((item) => item.id === action.payload.id)) {
    return state;
  }

  switch (action.type) {
    case 'ADD_LOCATION':
      return state.some((item) => item.id === action.payload.id)
        ? state
        : [...state, action.payload];
    case 'REMOVE_LOCATION':
      return state.filter((item) => item.id !== action.payload.id);
    case 'FETCH_STARTED':
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, status: 'loading', error: undefined } : item,
      );
    case 'FETCH_SUCCEEDED':
      return state.map((item) =>
        item.id === action.payload.id
          ? {
              ...item,
              status: 'success',
              weather: action.payload.weather,
              error: undefined,
            }
          : item,
      );
    case 'FETCH_FAILED':
      return state.map((item) =>
        item.id === action.payload.id
          ? { ...item, status: 'error', error: action.payload.error }
          : item,
      );
    default:
      return state;
  }
}
