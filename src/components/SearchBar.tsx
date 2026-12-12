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
      className="flex flex-col sm:flex-row items-center gap-4 max-w-2xl mx-auto bg-white p-3 rounded-2xl shadow-sm border border-slate-200 mb-8"
    >
      <label htmlFor="city-input">
        City:
        <input
          id="city-input"
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="flex-1 min-w-0 px-4 py-3 text-slate-900 bg-transparent border-0 focus:ring-0 focus:outline-none placeholder:text-slate-400"
        />
      </label>
      <label htmlFor="units-select">
        Units:
        <select
          id="units-select"
          value={units}
          onChange={(e) => onUnitsChange(e.target.value as Units)}
          className="px-3 py-2 bg-slate-100 rounded-xl text-sm font-medium text-slate-700 border-0 focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          <option value="metric">Metric</option>
          <option value="imperial">Imperial</option>
        </select>
      </label>

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex justify-center items-center px-6 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
};
