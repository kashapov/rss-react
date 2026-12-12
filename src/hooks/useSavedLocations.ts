import { useReducer } from 'react';
import type { WeatherResult } from '../api/openMeteo';
import {
  createSavedLocationFromResult,
  isSamePlace,
  savedLocationsReducer,
} from '../state/savedLocationsReducer';
import { useSavedLocationRefetch } from './useSavedLocationRefetch';

export function useSavedLocations() {
  const [locations, dispatch] = useReducer(savedLocationsReducer, []);
  const inFlightRef = useSavedLocationRefetch(locations, dispatch);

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
