import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SAVED_LOCATIONS_KEY } from './hooks/useSavedLocations';
import { mockWeatherApis } from './test/mockWeatherApis';

function resetAppTestState() {
  mockWeatherApis();
  window.localStorage.removeItem(SAVED_LOCATIONS_KEY);
}

function cleanupAppTestState() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.localStorage.removeItem(SAVED_LOCATIONS_KEY);
}

describe('App search', () => {
  beforeEach(resetAppTestState);
  afterEach(cleanupAppTestState);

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
  beforeEach(resetAppTestState);
  afterEach(cleanupAppTestState);

  it('adds a search result to saved locations and can remove it', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /add to saved/iu }));

    expect(screen.getByRole('button', { name: /^saved$/iu })).toBeDisabled();
    expect(screen.getByRole('heading', { level: 3, name: 'Berlin' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('restores saved locations from localStorage after remount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /add to saved/iu }));
    unmount();
    render(<App />);

    expect(screen.getByRole('heading', { level: 3, name: 'Berlin' })).toBeInTheDocument();
  });
});

describe('App saved location refresh', () => {
  beforeEach(resetAppTestState);
  afterEach(cleanupAppTestState);

  it('refetches a saved location through useEffect', async () => {
    mockWeatherApis({ temperatures: [20, 11] });
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /add to saved/iu }));

    expect(
      screen.getByRole('heading', { level: 3, name: 'Berlin' }).closest('li'),
    ).toHaveTextContent('20°C');

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 3, name: 'Berlin' }).closest('li'),
      ).toHaveTextContent('11°C');
    });
  });
});

describe('App units', () => {
  beforeEach(() => {
    mockWeatherApis({ temperatures: [68] });
    window.localStorage.removeItem(SAVED_LOCATIONS_KEY);
  });
  afterEach(cleanupAppTestState);

  it('shows imperial temperatures after searching in imperial units', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('radio', { name: /imperial/iu }));
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText('68°F')).toBeInTheDocument();
  });
});
