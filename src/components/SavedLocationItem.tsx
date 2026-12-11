import type { SavedLocationItemProps } from '../types';
import { WeatherDetails } from './WeatherDetails';

export const SavedLocationItem = ({ location, onRefresh, onDelete }: SavedLocationItemProps) => {
  const { id, name, units, weather, status, error } = location;
  const isLoading = status === 'loading';
  const isError = status === 'error';
  const isEmpty = (status === 'idle' || status === 'success') && !weather;
  return (
    <li>
      <h3>{name}</h3>
      {weather && <WeatherDetails weather={weather} units={units} />}
      {isLoading && <p aria-live="polite">⏳ Loading...</p>}
      {isError && <p aria-live="polite">{error ?? 'An error occurred'}</p>}
      {isEmpty && <p aria-live="polite">No data available</p>}
      <div>
        <button type="button" disabled={status === 'loading'} onClick={() => onRefresh(id)}>
          Refresh
        </button>
        <button type="button" onClick={() => onDelete(id)}>
          Delete
        </button>
      </div>
    </li>
  );
};
