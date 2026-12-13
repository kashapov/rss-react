import type { SavedLocation } from '../types';
import { formatTemperature } from '../utils/temperature';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocationItem({ location, onRemove, onRefetch }: SavedLocationItemProps) {
  const isLoading = location.status === 'loading';
  const errorMessage =
    location.status === 'error' ? (location.error ?? 'Could not refresh weather.') : null;

  return (
    <li className={`saved-item${isLoading ? ' saved-item--loading' : ''}`}>
      <div className="saved-item__body">
        <h3 className="saved-item__name">{location.name}</h3>
        {location.weather ? (
          <p className="saved-item__temp">
            {formatTemperature(location.weather.tempC, location.units)}
          </p>
        ) : (
          <p className="saved-item__temp saved-item__temp--placeholder">—</p>
        )}
        <p className="saved-item__status" aria-live="polite">
          {isLoading ? 'Refreshing…' : '\u00A0'}
        </p>
        <p className="saved-item__error" role={errorMessage ? 'alert' : undefined}>
          {errorMessage ?? '\u00A0'}
        </p>
        <p className="saved-item__meta">Units: {location.units}</p>
      </div>
      <div className="saved-item__actions">
        <button type="button" onClick={() => onRefetch(location.id)} disabled={isLoading}>
          Refresh
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
