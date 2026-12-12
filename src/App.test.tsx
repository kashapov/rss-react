import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function jsonResponse(data: unknown): Promise<Response> {
  return Promise.resolve(Response.json(data));
}

function mockWeatherApis(options?: { geocodeEmpty?: boolean; delayForecast?: boolean }) {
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

describe('App', () => {
  beforeEach(() => {
    mockWeatherApis();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the dashboard heading and search controls', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /city/iu })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /metric/iu })).toBeChecked();
    expect(screen.getByRole('button', { name: /search/iu })).toBeInTheDocument();
  });

  it('shows loading then weather after a successful search', async () => {
    const { resolveForecast } = mockWeatherApis({ delayForecast: true });
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByText(/loading weather for berlin/iu)).toBeInTheDocument();

    resolveForecast();

    expect(await screen.findByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
    expect(screen.getByText(/units:\s*metric/iu)).toBeInTheDocument();
  });

  it('shows a human-readable error when the city is not found', async () => {
    mockWeatherApis({ geocodeEmpty: true });
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Nowhere');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/no location found/iu);
    });
  });
});
