import type { WeatherResult, WeatherSnapshot } from '../api/openMeteo';
import type { SavedLocation } from '../types';

export type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetch_requested'; id: string }
  | { type: 'refetch_succeeded'; id: string; weather: WeatherSnapshot }
  | { type: 'refetch_failed'; id: string; error: string };

export function createSavedLocationFromResult(result: WeatherResult): SavedLocation {
  return {
    id: crypto.randomUUID(),
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    units: result.units,
    weather: result.weather,
    status: 'success',
  };
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added':
      return [...state, action.location];
    case 'removed':
      return state.filter((location) => location.id !== action.id);
    case 'refetch_requested':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );
    case 'refetch_succeeded':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              weather: action.weather,
              status: 'success',
              error: undefined,
            }
          : location,
      );
    case 'refetch_failed':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
  }
}

export function isSamePlace(a: SavedLocation, b: Pick<SavedLocation, 'latitude' | 'longitude'>) {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}
