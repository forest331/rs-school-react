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
    <main>
      <h1>Weather Dashboard — start here</h1>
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
