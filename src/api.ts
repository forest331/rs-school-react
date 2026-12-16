import type { SearchResult, Units, WeatherData } from './types';

export interface GeocodedCity {
  name: string;
  latitude: number;
  longitude: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseGeocodingResponse = (data: unknown): GeocodedCity => {
  if (!isRecord(data) || !Array.isArray(data.results) || data.results.length === 0) {
    throw new TypeError('City not found');
  }

  const first: unknown = data.results[0];
  if (
    !isRecord(first) ||
    typeof first.name !== 'string' ||
    typeof first.latitude !== 'number' ||
    typeof first.longitude !== 'number'
  ) {
    throw new TypeError('Invalid geocoding response format');
  }
  return {
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
  };
};

const parseWeatherResponse = (data: unknown): WeatherData => {
  if (!isRecord(data) || !isRecord(data.current_weather)) {
    throw new TypeError('Invalid weather response format');
  }

  const { temperature, weathercode } = data.current_weather;
  if (typeof temperature !== 'number' || typeof weathercode !== 'number') {
    throw new TypeError('Invalid weather values');
  }

  return {
    tempC: temperature,
    code: weathercode,
    fetchedAt: Date.now(),
  };
};

export const geocodeCity = async (query: string, signal?: AbortSignal): Promise<GeocodedCity> => {
  const encodedQuery = encodeURIComponent(query.trim());
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodedQuery}&count=1&language=en&format=json`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new TypeError('Failed to geocode city');
  }
  const data: unknown = await response.json();
  return parseGeocodingResponse(data);
};

export const fetchCurrentWeather = async (
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new TypeError('Failed to fetch current weather');
  }
  const data: unknown = await response.json();
  return parseWeatherResponse(data);
};

export const searchWeatherByCity = async (
  city: string,
  units: Units,
  signal?: AbortSignal,
): Promise<SearchResult> => {
  const location = await geocodeCity(city, signal);
  const weather = await fetchCurrentWeather(location.latitude, location.longitude, signal);
  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units,
    weather,
  };
};
