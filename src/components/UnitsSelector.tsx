import type { Units } from '../types';

const UNIT_OPTIONS: readonly Units[] = ['metric', 'imperial'];

interface UnitsSelectorProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
}

export function UnitsSelector({ units, onUnitsChange }: UnitsSelectorProps) {
  return (
    <fieldset className="search-bar__units">
      <legend className="search-bar__label">Units</legend>
      {UNIT_OPTIONS.map((option) => (
        <label key={option}>
          <input
            type="radio"
            name="units"
            value={option}
            checked={units === option}
            onChange={() => {
              onUnitsChange(option);
            }}
          />
          {option === 'metric' ? 'Metric' : 'Imperial'}
        </label>
      ))}
    </fieldset>
  );
}
