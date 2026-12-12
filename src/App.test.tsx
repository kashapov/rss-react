import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { mockWeatherApis } from './test/mockWeatherApis';

describe('App search', () => {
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

describe('App saved locations', () => {
  beforeEach(() => {
    mockWeatherApis();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('adds a search result to saved locations and can remove it', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByRole('button', { name: /add to saved/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add to saved/iu }));

    expect(screen.getByRole('button', { name: /^saved$/iu })).toBeDisabled();
    expect(screen.getByRole('heading', { level: 3, name: 'Berlin' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });
});
