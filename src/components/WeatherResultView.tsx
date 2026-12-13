import type { WeatherResult } from '../api/openMeteo';
import { formatTemperature } from '../utils/temperature';

interface WeatherResultViewProps {
  result: WeatherResult;
  onAdd?: (result: WeatherResult) => void;
  isSaved?: boolean;
}

export function WeatherResultView({ result, onAdd, isSaved = false }: WeatherResultViewProps) {
  return (
    <article className="weather-card" aria-label="Weather result">
      <h2>{result.name}</h2>
      <p className="weather-card__temp">{formatTemperature(result.weather.tempC, result.units)}</p>
      <p className="weather-card__meta">Weather code: {result.weather.code}</p>
      <p className="weather-card__meta">Units: {result.units}</p>
      {onAdd ? (
        <button
          type="button"
          className="weather-card__add"
          onClick={() => {
            onAdd(result);
          }}
          disabled={isSaved}
        >
          {isSaved ? 'Saved' : 'Add to saved'}
        </button>
      ) : null}
    </article>
  );
}
