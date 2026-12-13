import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchBar } from './components/SearchBar';
import { SavedLocations } from './components/SavedLocations';
import { ThrowErrorButton } from './components/ThrowErrorButton';
import { WeatherCard } from './components/WeatherCard';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import type { Units } from './types';
import './App.css';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const { submitted, status, result, error, search } = useWeatherSearch();
  const { locations, addFromResult, remove, refetch, isSaved } = useSavedLocations();

  return (
    <main className="app">
      <h1 className="app__title">Weather Dashboard</h1>

      <ErrorBoundary>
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
            <WeatherCard
              submitted={submitted}
              status={status}
              result={result}
              error={error}
              onAdd={addFromResult}
              isSaved={result ? isSaved(result) : false}
            />
          </section>

          <SavedLocations locations={locations} onRemove={remove} onRefetch={refetch} />
        </div>

        <ThrowErrorButton />
      </ErrorBoundary>
    </main>
  );
}
