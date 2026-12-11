import type { WeatherCardProps } from '../types';
import { WeatherDetails } from './WeatherDetails';

export const WeatherCard = ({ result, isSaved, onSave }: WeatherCardProps) => {
  const { name, units, weather } = result;
  return (
    <article>
      <h2>{name}</h2>
      <WeatherDetails weather={weather} units={units} />
      <button type="button" disabled={isSaved} onClick={onSave}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </article>
  );
};
