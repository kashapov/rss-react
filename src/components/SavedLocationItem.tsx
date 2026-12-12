import type { SavedLocation } from '../types';
import { formatTemperature } from '../utils/temperature';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocationItem({ location, onRemove, onRefetch }: SavedLocationItemProps) {
  const isLoading = location.status === 'loading';

  return (
    <li className="saved-item">
      <div className="saved-item__body">
        <h3 className="saved-item__name">{location.name}</h3>
        {location.weather ? (
          <p className="saved-item__temp">
            {formatTemperature(location.weather.tempC, location.units)}
          </p>
        ) : null}
        {isLoading ? <p className="saved-item__status">Refreshing…</p> : null}
        {location.status === 'error' ? (
          <p className="saved-item__error" role="alert">
            {location.error ?? 'Could not refresh weather.'}
          </p>
        ) : null}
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
