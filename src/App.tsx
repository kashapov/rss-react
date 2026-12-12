import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import type { Units } from './types';
import './App.css';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const { submitted, status, result, error, search } = useWeatherSearch();

  return (
    <main className="app">
      <h1 className="app__title">Weather Dashboard</h1>

      <div className="layout">
        <section className="search-area" aria-labelledby="search-heading">
          <h2 id="search-heading">Search</h2>
          <SearchBar
            city={city}
            units={units}
            onCityChange={setCity}
            onUnitsChange={setUnits}
            onSearch={() => {
              search(city, units);
            }}
          />
        </section>

        <section className="results-area" aria-labelledby="results-heading">
          <h2 id="results-heading">Result</h2>
          <WeatherCard submitted={submitted} status={status} result={result} error={error} />
        </section>
      </div>
    </main>
  );
}
