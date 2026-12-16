import type { SavedLocation, SearchResult, Units } from './types';

export const WeatherCodeToDescription: Record<number, string> = {
  0: 'Clear sky ☀️',
  3: 'Cloudy ☁️',
  61: 'Rain 🌧️',
};

export function formatTemperature(tempC: number, units: Units): string {
  return units === 'metric' ? `${Math.round(tempC)} °C` : `${Math.round((tempC * 9) / 5 + 32)} °F`;
}

export function getWeatherDescription(code: number): string {
  return WeatherCodeToDescription[code] ?? 'Unknown';
}

export const makeId = (latitude: number, longitude: number) => {
  return `${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
};

export const toSavedLocation = (result: SearchResult): SavedLocation => {
  const { name, latitude, longitude, units, weather } = result;
  return {
    id: makeId(latitude, longitude),
    name,
    latitude,
    longitude,
    units,
    weather,
    status: 'success',
  };
};

export const hasSavedLocation = (
  result: SearchResult | null,
  locations: SavedLocation[],
): boolean => {
  if (!result) return false;
  const targetId = makeId(result.latitude, result.longitude);
  return locations.some((item) => item.id === targetId);
};
