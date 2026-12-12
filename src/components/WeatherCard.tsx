import type { WeatherCardProps } from '../types';
import { WeatherDetails } from './WeatherDetails';

export const WeatherCard = ({ result, isSaved, onSave }: WeatherCardProps) => {
  const { name, units, weather } = result;
  return (
    <article className="relative overflow-hidden max-w-2xl mx-auto bg-gradient-to-br from-sky-50 to-blue-100 border border-blue-200 rounded-3xl p-8 shadow-sm text-slate-800 mb-8">
      <h2 className="text-3xl font-bold tracking-tight mb-2">{name}</h2>
      <WeatherDetails weather={weather} units={units} />
      <button
        className="mt-6 px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors"
        type="button"
        disabled={isSaved}
        onClick={onSave}
      >
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </article>
  );
};
