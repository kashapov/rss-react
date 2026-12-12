import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocations({ locations, onRemove, onRefetch }: SavedLocationsProps) {
  return (
    <section className="saved-area" aria-labelledby="saved-heading">
      <h2 id="saved-heading">Saved locations</h2>
      {locations.length === 0 ? (
        <p className="saved-area__empty">No saved locations yet. Add one from a search result.</p>
      ) : (
        <ul className="saved-list">
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefetch={onRefetch}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
