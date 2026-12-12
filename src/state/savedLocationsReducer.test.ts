import { describe, expect, it } from 'vitest';
import type { WeatherResult } from '../api/openMeteo';
import type { SavedLocation } from '../types';
import { createSavedLocationFromResult, savedLocationsReducer } from './savedLocationsReducer';

const sampleResult: WeatherResult = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  weather: { tempC: 20, code: 1, fetchedAt: 1000 },
};

describe('savedLocationsReducer add/remove', () => {
  it('adds a location from a search result', () => {
    const location = createSavedLocationFromResult(sampleResult);
    const next = savedLocationsReducer([], { type: 'added', location });

    expect(next).toHaveLength(1);
    expect(next[0]?.name).toBe('Berlin');
    expect(next[0]?.status).toBe('success');
  });

  it('removes a location by id', () => {
    const location = createSavedLocationFromResult(sampleResult);
    const state = savedLocationsReducer([], { type: 'added', location });
    const next = savedLocationsReducer(state, { type: 'removed', id: location.id });

    expect(next).toEqual([]);
  });
});

describe('savedLocationsReducer refetch', () => {
  it('moves a location through refetch loading and success', () => {
    const location = createSavedLocationFromResult(sampleResult);
    const loading = savedLocationsReducer([location], {
      type: 'refetch_requested',
      id: location.id,
    });
    expect(loading[0]?.status).toBe('loading');

    const success = savedLocationsReducer(loading, {
      type: 'refetch_succeeded',
      id: location.id,
      weather: { tempC: 12, code: 2, fetchedAt: 2000 },
    });
    expect(success[0]?.status).toBe('success');
    expect(success[0]?.weather?.tempC).toBe(12);
  });

  it('records a refetch failure without dropping the location', () => {
    const location: SavedLocation = {
      ...createSavedLocationFromResult(sampleResult),
      status: 'loading',
    };
    const next = savedLocationsReducer([location], {
      type: 'refetch_failed',
      id: location.id,
      error: 'Network down',
    });

    expect(next[0]?.status).toBe('error');
    expect(next[0]?.error).toBe('Network down');
  });
});
