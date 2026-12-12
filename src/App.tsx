import { SearchBar } from './components/SearchBar';
import { useState } from 'react';
import type { Units } from './types';
import { WeatherCard } from './components/WeatherCard';
import { mockSavedLocations, mockSearchResult } from './mocks';
import { SavedLocations } from './components/SavedLocations';

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSearch = () => {
    console.log(`Searching for ${query} with units ${units}`);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 text-slate-900">
      <h1 className="text-3xl font-extrabold text-slate-800 text-center mb-8 tracking-tight">
        Weather Dashboard — start here
      </h1>
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        units={units}
        onUnitsChange={setUnits}
        onSubmit={handleSearch}
      />
      <WeatherCard
        result={mockSearchResult}
        isSaved={false}
        onSave={() => console.log('Saving weather data')}
      />
      <SavedLocations
        locations={mockSavedLocations}
        onRefresh={() => console.log('refresh')}
        onDelete={() => console.log('Delete')}
      />
    </main>
  );
}
