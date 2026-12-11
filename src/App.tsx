import { SearchBar } from './components/SearchBar';
import { useState } from 'react';
import type { Units } from './types';
import { WeatherCard } from './components/WeatherCard';
import { mockSearchResult } from './mocks';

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
      <p>
        Open <code>TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>CLAUDE.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p>
    </main>
  );
}
