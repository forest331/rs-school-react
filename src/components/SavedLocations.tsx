import type { SavedLocationsProps } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

export const SavedLocations = ({ locations, onRefresh, onDelete }: SavedLocationsProps) => {
  if (locations.length === 0) {
    return (
      <p className="max-w-2xl mx-auto mt-4 mb-2 text-sm text-700 border border-red-200 rounded-lg px-4 py-3">
        No saved locations yet
      </p>
    );
  }
  return (
    <ul className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch list-none p-0 m-0">
      {locations.map((location) => (
        <SavedLocationItem
          key={location.id}
          location={location}
          onRefresh={onRefresh}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
};
