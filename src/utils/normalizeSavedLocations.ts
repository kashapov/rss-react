import type { SavedLocation, Status, Units } from '../types';

const UNITS: readonly Units[] = ['metric', 'imperial'];
const STATUSES: readonly Status[] = ['idle', 'loading', 'success', 'error'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWeatherSnapshot(
  value: unknown,
): value is { tempC: number; code: number; fetchedAt: number } {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    typeof value.fetchedAt === 'number'
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidWeather = value.weather === undefined || isWeatherSnapshot(value.weather);

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    UNITS.includes(value.units as Units) &&
    STATUSES.includes(value.status as Status) &&
    hasValidWeather
  );
}

/** Drop corrupt entries and clear in-flight loading after a reload. */
export function normalizeSavedLocations(value: unknown): SavedLocation[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => isSavedLocation(item))
    .map((location) => {
      if (location.status !== 'loading') {
        return location;
      }

      return {
        ...location,
        status: location.weather ? 'success' : 'idle',
        error: undefined,
      };
    });
}
