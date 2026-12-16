import type { SavedLocationItemProps } from '../types';
import { WeatherDetails } from './WeatherDetails';

export const SavedLocationItem = ({ location, onRefresh, onDelete }: SavedLocationItemProps) => {
  const { id, name, units, weather, status, error } = location;
  const isLoading = status === 'loading';
  const isError = status === 'error';
  const isEmpty = (status === 'idle' || status === 'success') && !weather;
  return (
    <li className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 h-full flex flex-col relative overflow-hidden">
      <div>
        <h3 className="text-lg font-bold text-slate-800">{name}</h3>
        {weather && <WeatherDetails weather={weather} units={units} />}
        {isLoading && <p aria-live="polite">Loading... ⏳</p>}
        {isError && <p aria-live="polite">{error ?? 'An error occurred'}</p>}
        {isEmpty && <p aria-live="polite">No data available</p>}
      </div>

      <div className="flex gap-2 mt-auto pt-4 border-t border-slate-100 w-full">
        <button
          className="flex-1 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
          type="button"
          disabled={status === 'loading'}
          onClick={() => onRefresh(id)}
        >
          Refresh
        </button>
        <button
          className="flex-1 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
          type="button"
          onClick={() => onDelete(id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
};
