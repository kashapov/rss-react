import { useEffect, useRef, type Dispatch } from 'react';
import { fetchWeatherSnapshot, WeatherApiError } from '../api/openMeteo';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';

function toErrorMessage(error: unknown): string {
  if (error instanceof WeatherApiError) {
    return error.message;
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return '';
  }
  return 'Could not refresh weather. Check your connection and try again.';
}

function startLocationRefetch(
  location: SavedLocation,
  dispatch: Dispatch<SavedLocationsAction>,
  inFlight: Map<string, AbortController>,
) {
  const controller = new AbortController();
  inFlight.set(location.id, controller);

  void fetchWeatherSnapshot(
    location.latitude,
    location.longitude,
    location.units,
    controller.signal,
  )
    .then((weather) => {
      if (controller.signal.aborted) {
        return;
      }
      dispatch({ type: 'refetch_succeeded', id: location.id, weather });
    })
    .catch((unknownError: unknown) => {
      if (controller.signal.aborted) {
        return;
      }
      const message = toErrorMessage(unknownError);
      if (message === '') {
        return;
      }
      dispatch({ type: 'refetch_failed', id: location.id, error: message });
    })
    .finally(() => {
      inFlight.delete(location.id);
    });
}

export function useSavedLocationRefetch(
  locations: SavedLocation[],
  dispatch: Dispatch<SavedLocationsAction>,
) {
  const inFlightRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const pending = locations.filter((location) => location.status === 'loading');

    for (const location of pending) {
      if (inFlightRef.current.has(location.id)) {
        continue;
      }
      startLocationRefetch(location, dispatch, inFlightRef.current);
    }
  }, [locations, dispatch]);

  useEffect(() => {
    const inFlight = inFlightRef.current;
    return () => {
      for (const controller of inFlight.values()) {
        controller.abort();
      }
      inFlight.clear();
    };
  }, []);

  return inFlightRef;
}
