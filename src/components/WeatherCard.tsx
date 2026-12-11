import type { WeatherCardProps } from '../types';

const WeatherCodeToDescription: Record<number, string> = {
  0: 'Clear sky ☀️',
  3: 'Cloudy ☁️',
  61: 'Rain 🌧️',
};

export const WeatherCard = ({ result, isSaved, onSave }: WeatherCardProps) => {
  const {
    name,
    units,
    weather: { tempC, code },
  } = result;
  const temp =
    units === 'metric' ? `${Math.round(tempC)} °C` : `${Math.round((tempC * 9) / 5 + 32)} °F`;
  const description = WeatherCodeToDescription[code] ?? 'Unknown';
  return (
    <article>
      <h2>{name}</h2>
      <p>{temp}</p>
      <p>{description}</p>
      <button type="button" disabled={isSaved} onClick={onSave}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </article>
  );
};
