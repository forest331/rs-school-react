import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocations } from './SavedLocations';
import type { SavedLocation } from '../types';

const item: SavedLocation = {
  id: '51.5074:-0.1278',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'success',
  weather: { tempC: 20, code: 0, fetchedAt: 1 },
};

describe('SavedLocations', () => {
  it('shows an empty state when there are no locations', () => {
    render(<SavedLocations locations={[]} onRefresh={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders a list with an item per saved location', () => {
    const paris: SavedLocation = {
      ...item,
      id: '48.8566:2.3522',
      name: 'Paris',
    };

    render(<SavedLocations locations={[item, paris]} onRefresh={vi.fn()} onDelete={vi.fn()} />);

    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
  });
});
