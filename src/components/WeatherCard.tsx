import type { WeatherResult } from '../api/openMeteo';
import type { Status, SubmittedSearch } from '../types';
import { formatTemperature } from '../utils/temperature';

interface WeatherCardProps {
  submitted: SubmittedSearch | null;
  status: Status;
  result: WeatherResult | null;
  error: string | null;
}

export function WeatherCard({ submitted, status, result, error }: WeatherCardProps) {
  if (submitted === null) {
    return (
      <div className="weather-card" aria-label="Weather result">
        <p>Search for a city to see the current weather.</p>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="weather-card" aria-label="Weather result" aria-busy="true">
        <p className="weather-card__status">Loading weather for {submitted.city}…</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="weather-card weather-card--error" aria-label="Weather result" role="alert">
        <p>{error ?? 'Something went wrong while loading the weather.'}</p>
      </div>
    );
  }

  if (result === null) {
    return (
      <div className="weather-card" aria-label="Weather result">
        <p>Search for a city to see the current weather.</p>
      </div>
    );
  }

  return (
    <article className="weather-card" aria-label="Weather result">
      <h2>{result.name}</h2>
      <p className="weather-card__temp">{formatTemperature(result.weather.tempC, result.units)}</p>
      <p className="weather-card__meta">Weather code: {result.weather.code}</p>
      <p className="weather-card__meta">Units: {result.units}</p>
    </article>
  );
}
