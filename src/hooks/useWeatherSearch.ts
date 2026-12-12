import { useEffect, useState } from 'react';
import { fetchWeatherForCity, WeatherApiError, type WeatherResult } from '../api/openMeteo';
import type { Status, SubmittedSearch, Units } from '../types';

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function toErrorMessage(error: unknown): string {
  if (error instanceof WeatherApiError) {
    return error.message;
  }
  return 'Could not load weather. Check your connection and try again.';
}

export function useWeatherSearch() {
  const [submitted, setSubmitted] = useState<SubmittedSearch | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function search(city: string, units: Units) {
    const trimmed = city.trim();
    if (trimmed === '') {
      return;
    }

    setStatus('loading');
    setError(null);
    setResult(null);
    setSubmitted({ city: trimmed, units });
  }

  useEffect(() => {
    if (submitted === null) {
      return;
    }

    const controller = new AbortController();

    void fetchWeatherForCity(submitted.city, submitted.units, controller.signal)
      .then((weather) => {
        if (controller.signal.aborted) {
          return;
        }
        setResult(weather);
        setStatus('success');
      })
      .catch((unknownError: unknown) => {
        if (controller.signal.aborted || isAbortError(unknownError)) {
          return;
        }
        setError(toErrorMessage(unknownError));
        setStatus('error');
      });

    return () => {
      controller.abort();
    };
  }, [submitted]);

  return { submitted, status, result, error, search };
}
