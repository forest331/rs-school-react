import { SearchBar } from './components/SearchBar';
import { useState } from 'react';
import type { Units } from './types';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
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
      <p>
        Open <code>TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>CLAUDE.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p>
    </main>
  );
}
