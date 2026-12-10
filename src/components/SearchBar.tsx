import type { SearchBarProps, Units } from '../types';

export const SearchBar = ({
  query,
  units,
  isLoading = false,
  onQueryChange,
  onUnitsChange,
  onSubmit,
}: SearchBarProps) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor="city-input">
        City:
        <input
          id="city-input"
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </label>

      <label htmlFor="units-select">
        Units:
        <select
          id="units-select"
          value={units}
          onChange={(e) => onUnitsChange(e.target.value as Units)}
        >
          <option value="metric">Metric</option>
          <option value="imperial">Imperial</option>
        </select>
      </label>

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
};
