import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, geocodeCity } from './api';

const mockResponse = (data: unknown, ok = true) =>
  ({
    ok,
    json: vi.fn().mockResolvedValue(data),
  }) as unknown as Response;

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(Date, 'now').mockReturnValue(1718000000000);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('geocodeCity', () => {
  it('returns a geocoded city on a successful response', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        results: [{ name: 'London', latitude: 51.5074, longitude: -0.1278 }],
      }),
    );

    const city = await geocodeCity('London');

    expect(city).toEqual({
      name: 'London',
      latitude: 51.5074,
      longitude: -0.1278,
    });
  });

  it('builds the geocoding URL from the trimmed, encoded query', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        results: [{ name: 'New York', latitude: 40.7128, longitude: -74.006 }],
      }),
    );

    await geocodeCity('  New York  ');

    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('name=New%20York');
    expect(url).toContain('count=1');
    expect(url).toContain('format=json');
  });

  it('passes the AbortSignal to fetch', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        results: [{ name: 'London', latitude: 0, longitude: 0 }],
      }),
    );
    const controller = new AbortController();

    await geocodeCity('London', controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      signal: controller.signal,
    });
  });

  it('throws when HTTP response is not ok', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({}, false));

    await expect(geocodeCity('London')).rejects.toThrow('Failed to geocode city');
  });

  it('throws when results are missing', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({}));

    await expect(geocodeCity('Nowhere')).rejects.toThrow('City not found');
  });

  it('throws when results are empty', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ results: [] }));

    await expect(geocodeCity('Nowhere')).rejects.toThrow('City not found');
  });

  it('throws when results is not an array', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ results: 'oops' }));

    await expect(geocodeCity('London')).rejects.toThrow('City not found');
  });

  it('throws when the response is not an object', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(null));

    await expect(geocodeCity('London')).rejects.toThrow('City not found');
  });

  it('throws a TypeError when the first result has an invalid shape', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        results: [{ name: 123, latitude: 'x', longitude: null }],
      }),
    );

    await expect(geocodeCity('London')).rejects.toBeInstanceOf(TypeError);
  });

  it('throws a TypeError when the first result is not an object', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ results: [null] }));

    await expect(geocodeCity('London')).rejects.toBeInstanceOf(TypeError);
  });
});

describe('fetchCurrentWeather', () => {
  it('returns weather data on a successful response', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        current_weather: { temperature: 20, weathercode: 0 },
      }),
    );

    const weather = await fetchCurrentWeather(51.5074, -0.1278);

    expect(weather).toEqual({
      tempC: 20,
      code: 0,
      fetchedAt: 1718000000000,
    });
  });

  it('builds the forecast URL with coordinates and metric units', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ current_weather: { temperature: 0, weathercode: 0 } }),
    );

    await fetchCurrentWeather(51.5074, -0.1278);

    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('latitude=51.5074');
    expect(url).toContain('longitude=-0.1278');
    expect(url).toContain('current_weather=true');
    expect(url).toContain('temperature_unit=celsius');
  });

  it('passes the AbortSignal to fetch', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ current_weather: { temperature: 0, weathercode: 0 } }),
    );
    const controller = new AbortController();

    await fetchCurrentWeather(0, 0, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      signal: controller.signal,
    });
  });

  it('throws when HTTP response is not ok', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({}, false));

    await expect(fetchCurrentWeather(0, 0)).rejects.toThrow('Failed to fetch current weather');
  });

  it('throws when current_weather is missing', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({}));

    await expect(fetchCurrentWeather(0, 0)).rejects.toThrow('Invalid weather response format');
  });

  it('throws when current_weather is not an object', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ current_weather: null }));

    await expect(fetchCurrentWeather(0, 0)).rejects.toThrow('Invalid weather response format');
  });

  it('throws when the response is not an object', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(null));

    await expect(fetchCurrentWeather(0, 0)).rejects.toThrow('Invalid weather response format');
  });

  it('throws a TypeError when temperature or code are not numbers', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ current_weather: { temperature: '20', weathercode: 0 } }),
    );

    await expect(fetchCurrentWeather(0, 0)).rejects.toBeInstanceOf(TypeError);
  });
});
