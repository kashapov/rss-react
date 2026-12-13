import { describe, expect, it } from 'vitest';
import { normalizeSavedLocations } from './normalizeSavedLocations';

describe('normalizeSavedLocations', () => {
  it('returns an empty list for invalid payloads', () => {
    expect(normalizeSavedLocations(null)).toEqual([]);
    expect(normalizeSavedLocations({})).toEqual([]);
  });

  it('keeps valid locations and clears loading after reload', () => {
    const normalized = normalizeSavedLocations([
      {
        id: '1',
        name: 'Berlin',
        latitude: 1,
        longitude: 2,
        units: 'metric',
        weather: { tempC: 10, code: 1, fetchedAt: 1 },
        status: 'loading',
      },
      { id: 2, name: 'bad' },
    ]);

    expect(normalized).toHaveLength(1);
    expect(normalized[0]?.status).toBe('success');
  });

  it('drops locations with a corrupt weather payload', () => {
    const normalized = normalizeSavedLocations([
      {
        id: '1',
        name: 'Berlin',
        latitude: 1,
        longitude: 2,
        units: 'metric',
        weather: { tempC: 'hot', code: 1 },
        status: 'success',
      },
    ]);

    expect(normalized).toEqual([]);
  });
});
