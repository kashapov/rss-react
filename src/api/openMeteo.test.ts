import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeatherForCity, fetchWeatherSnapshot, WeatherApiError } from './openMeteo';

describe('fetchWeatherForCity', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('fetches weather for a city in metric units', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('geocoding-api.open-meteo.com')) {
          return Promise.resolve(
            Response.json({
              results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }],
            }),
          );
        }
        return Promise.resolve(
          Response.json({
            current: { temperature_2m: 18, weather_code: 3 },
          }),
        );
      }),
    );

    const result = await fetchWeatherForCity('Berlin', 'metric', new AbortController().signal);
    expect(result.name).toBe('Berlin');
    expect(result.weather.tempC).toBe(18);
  });

  it('throws a readable error when geocoding finds nothing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(Response.json({ results: [] }))),
    );

    await expect(
      fetchWeatherForCity('Nowhere', 'metric', new AbortController().signal),
    ).rejects.toBeInstanceOf(WeatherApiError);
  });
});

describe('fetchWeatherSnapshot', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('converts imperial forecast temperatures to Celsius', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            current: { temperature_2m: 68, weather_code: 1 },
          }),
        ),
      ),
    );

    const weather = await fetchWeatherSnapshot(1, 2, 'imperial', new AbortController().signal);
    expect(weather.tempC).toBeCloseTo(20);
  });

  it('throws when the forecast response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(null, { status: 500 }))),
    );

    await expect(
      fetchWeatherSnapshot(1, 2, 'metric', new AbortController().signal),
    ).rejects.toThrow(/unavailable/iu);
  });
});
