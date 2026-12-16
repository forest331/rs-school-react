import { useState } from 'react';
import type { Units } from './types';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import { StorageError } from './components/StorageError';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';
import { SearchError } from './components/SearchError';

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const { locations, storageError, addLocation, removeLocation, refreshLocation, isLocationSaved } =
    useSavedLocations();

  const {
    status: searchStatus,
    result: searchResult,
    error: searchError,
    search,
  } = useWeatherSearch();
  const handleSearch = () => {
    search(query, units);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 text-slate-900">
      <h1 className="text-3xl font-extrabold text-slate-800 text-center mb-8 tracking-tight">
        Weather Dashboard
      </h1>
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        units={units}
        onUnitsChange={setUnits}
        onSubmit={handleSearch}
        isLoading={searchStatus === 'loading'}
      />
      <ErrorBoundary>
        {searchResult && (
          <WeatherCard
            result={searchResult}
            isSaved={isLocationSaved(searchResult)}
            onSave={() => addLocation(searchResult)}
          />
        )}
        {searchStatus === 'error' && <SearchError message={searchError} />}
        <StorageError storageError={storageError} />
        <SavedLocations
          locations={locations}
          onRefresh={refreshLocation}
          onDelete={removeLocation}
        />
        <ErrorTrigger />
      </ErrorBoundary>
    </main>
  );
}
