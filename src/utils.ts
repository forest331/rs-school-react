import type { Units } from './types';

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
