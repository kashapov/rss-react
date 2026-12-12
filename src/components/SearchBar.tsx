import type { FormEvent } from 'react';
import type { Units } from '../types';
import { UnitsSelector } from './UnitsSelector';

interface SearchBarProps {
  city: string;
  units: Units;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSearch: () => void;
}

export function SearchBar({ city, units, onCityChange, onUnitsChange, onSearch }: SearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch();
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} aria-label="City search">
      <label className="search-bar__field">
        <span className="search-bar__label">City</span>
        <input
          type="text"
          name="city"
          value={city}
          onChange={(event) => {
            onCityChange(event.target.value);
          }}
          placeholder="Enter a city"
          autoComplete="address-level2"
        />
      </label>

      <UnitsSelector units={units} onUnitsChange={onUnitsChange} />

      <button type="submit">Search</button>
    </form>
  );
}
