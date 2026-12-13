import type { WeatherResult } from '../api/openMeteo';
import type { Status, SubmittedSearch } from '../types';
import { WeatherResultView } from './WeatherResultView';

interface WeatherCardProps {
  submitted: SubmittedSearch | null;
  status: Status;
  result: WeatherResult | null;
  error: string | null;
  onAdd?: (result: WeatherResult) => void;
  isSaved?: boolean;
}

function EmptyWeatherCard() {
  return (
    <div className="weather-card" aria-label="Weather result">
      <p>Search for a city to see the current weather.</p>
    </div>
  );
}

export function WeatherCard({
  submitted,
  status,
  result,
  error,
  onAdd,
  isSaved = false,
}: WeatherCardProps) {
  if (status === 'loading' && submitted !== null) {
    return (
      <div className="weather-card" aria-label="Weather result" aria-busy="true">
        <p className="weather-card__status">Loading weather for {submitted.city}…</p>
      </div>
    );
  }

  if (status === 'error' && submitted !== null) {
    return (
      <div className="weather-card weather-card--error" aria-label="Weather result" role="alert">
        <p>{error ?? 'Something went wrong while loading the weather.'}</p>
      </div>
    );
  }

  if (result !== null && status === 'success') {
    return <WeatherResultView result={result} onAdd={onAdd} isSaved={isSaved} />;
  }

  return <EmptyWeatherCard />;
}
