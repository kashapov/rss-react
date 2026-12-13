import { vi } from 'vitest';

function jsonResponse(data: unknown): Promise<Response> {
  return Promise.resolve(Response.json(data));
}

function nextTemperature(temperatures: number[]): number {
  if (temperatures.length > 1) {
    return temperatures.shift() ?? 20;
  }
  return temperatures[0] ?? 20;
}

export function mockWeatherApis(options?: {
  geocodeEmpty?: boolean;
  delayForecast?: boolean;
  temperatures?: number[];
  forecastMissing?: boolean;
}) {
  let releaseForecast: (() => void) | null = null;
  const forecastGate = options?.delayForecast
    ? new Promise<void>((resolve) => {
        releaseForecast = resolve;
      })
    : Promise.resolve();
  const temperatures = [...(options?.temperatures ?? [20])];

  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('geocoding-api.open-meteo.com')) {
        return options?.geocodeEmpty
          ? jsonResponse({ results: [] })
          : jsonResponse({
              results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }],
            });
      }
      if (url.includes('api.open-meteo.com')) {
        if (options?.forecastMissing) {
          return forecastGate.then(() => Response.json({ current: {} }));
        }
        const temperature = nextTemperature(temperatures);
        return forecastGate.then(() =>
          Response.json({
            current: { temperature_2m: temperature, weather_code: 1 },
          }),
        );
      }
      return Promise.resolve(new Response(null, { status: 404 }));
    }),
  );

  return {
    resolveForecast() {
      releaseForecast?.();
    },
  };
}
