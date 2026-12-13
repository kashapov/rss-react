import { useEffect, useReducer } from 'react';
import type { WeatherResult } from '../api/openMeteo';
import {
  createSavedLocationFromResult,
  isSamePlace,
  savedLocationsReducer,
} from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';
import { normalizeSavedLocations } from '../utils/normalizeSavedLocations';
import { useLocalStorage } from './useLocalStorage';
import { useSavedLocationRefetch } from './useSavedLocationRefetch';

export const SAVED_LOCATIONS_KEY = 'weather-dashboard:saved-locations';

export function useSavedLocations() {
  const { initialValue, persist } = useLocalStorage<SavedLocation[]>(SAVED_LOCATIONS_KEY, []);
  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    initialValue,
    normalizeSavedLocations,
  );
  const inFlightRef = useSavedLocationRefetch(locations, dispatch);

  useEffect(() => {
    const serialized = JSON.stringify(locations);
    if (window.localStorage.getItem(SAVED_LOCATIONS_KEY) === serialized) {
      return;
    }
    persist(locations);
  }, [locations, persist]);

  function addFromResult(result: WeatherResult) {
    const alreadySaved = locations.some((location) => isSamePlace(location, result));
    if (alreadySaved) {
      return;
    }
    dispatch({ type: 'added', location: createSavedLocationFromResult(result) });
  }

  function remove(id: string) {
    inFlightRef.current.get(id)?.abort();
    inFlightRef.current.delete(id);
    dispatch({ type: 'removed', id });
  }

  function refetch(id: string) {
    dispatch({ type: 'refetch_requested', id });
  }

  return {
    locations,
    addFromResult,
    remove,
    refetch,
    isSaved: (result: WeatherResult) => locations.some((location) => isSamePlace(location, result)),
  };
}
