export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SearchResult {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: WeatherData;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface WeatherDetailsProps {
  weather: WeatherData;
  units: Units;
}

export interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefresh: (id: string) => void;
  onDelete: (id: string) => void;
}

export interface SavedLocationItemProps {
  location: SavedLocation;
  onRefresh: (id: string) => void;
  onDelete: (id: string) => void;
}

export interface SearchBarProps {
  query: string;
  units: Units;
  isLoading?: boolean;
  onQueryChange: (value: string) => void;
  onUnitsChange: (value: Units) => void;
  onSubmit: () => void;
}

export interface WeatherCardProps {
  result: SearchResult;
  isSaved: boolean;
  onSave: () => void;
}
