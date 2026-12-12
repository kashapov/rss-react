import { vi } from 'vitest';

function jsonResponse(data: unknown): Promise<Response> {
  return Promise.resolve(Response.json(data));
}

export function mockWeatherApis(options?: { geocodeEmpty?: boolean; delayForecast?: boolean }) {
  let releaseForecast: (() => void) | null = null;
  const forecastGate = options?.delayForecast
    ? new Promise<void>((resolve) => {
        releaseForecast = resolve;
      })
    : Promise.resolve();

  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const url = String(input);

      if (url.includes('geocoding-api.open-meteo.com')) {
        if (options?.geocodeEmpty) {
          return jsonResponse({ results: [] });
        }
        return jsonResponse({
          results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }],
        });
      }

      if (url.includes('api.open-meteo.com')) {
        return forecastGate.then(() =>
          Response.json({
            current: { temperature_2m: 20, weather_code: 1 },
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
