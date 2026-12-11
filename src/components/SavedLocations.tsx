import type { SavedLocationsProps } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

export const SavedLocations = ({ locations, onRefresh, onDelete }: SavedLocationsProps) => {
  if (locations.length === 0) {
    return <p>No saved locations yet</p>;
  }
  return (
    <ul>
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
