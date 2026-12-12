import type { SubmittedSearch } from '../types';

interface WeatherCardProps {
  submitted: SubmittedSearch | null;
}

export function WeatherCard({ submitted }: WeatherCardProps) {
  if (submitted === null) {
    return (
      <div className="weather-card" aria-label="Weather result">
        <p>Search for a city to see the current weather.</p>
      </div>
    );
  }

  return (
    <article className="weather-card" aria-label="Weather result">
      <h2>{submitted.city}</h2>
      <p>Units: {submitted.units}</p>
      <p className="weather-card__hint">Weather data will appear here after fetch is wired.</p>
    </article>
  );
}
