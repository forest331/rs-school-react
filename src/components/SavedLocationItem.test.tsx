import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocation } from '../types';

const base: SavedLocation = {
  id: '51.5074:-0.1278',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'success',
  weather: { tempC: 20, code: 0, fetchedAt: 1 },
};

describe('SavedLocationItem', () => {
  it('renders city name, weather and enabled actions for a success item', () => {
    render(<SavedLocationItem location={base} onRefresh={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('20 °C')).toBeInTheDocument();
    expect(screen.getByText('Clear sky ☀️')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled();
  });

  it('calls onRefresh with the id when Refresh is clicked', async () => {
    const onRefresh = vi.fn();
    const user = userEvent.setup();
    render(<SavedLocationItem location={base} onRefresh={onRefresh} onDelete={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(onRefresh).toHaveBeenCalledWith(base.id);
  });

  it('calls onDelete with the id when Delete is clicked', async () => {
    const onDelete = vi.fn();
    const user = userEvent.setup();
    render(<SavedLocationItem location={base} onRefresh={vi.fn()} onDelete={onDelete} />);

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onDelete).toHaveBeenCalledWith(base.id);
  });

  it('shows a loading indicator and disables Refresh while loading', () => {
    render(
      <SavedLocationItem
        location={{ ...base, status: 'loading' }}
        onRefresh={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText(/Loading/u)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled();
  });

  it('shows the error message and keeps cached weather visible', () => {
    render(
      <SavedLocationItem
        location={{ ...base, status: 'error', error: 'Network error' }}
        onRefresh={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText('Network error')).toBeInTheDocument();
    expect(screen.getByText('20 °C')).toBeInTheDocument();
  });

  it('shows a fallback error text when status is error without a message', () => {
    render(
      <SavedLocationItem
        location={{
          ...base,
          status: 'error',
          error: undefined,
          weather: undefined,
        }}
        onRefresh={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText(/error/iu)).toBeInTheDocument();
  });

  it('shows an empty state when idle without weather', () => {
    render(
      <SavedLocationItem
        location={{ ...base, status: 'idle', weather: undefined }}
        onRefresh={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText(/No data/iu)).toBeInTheDocument();
  });

  it('formats temperature in imperial units', () => {
    render(
      <SavedLocationItem
        location={{ ...base, units: 'imperial' }}
        onRefresh={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText('68 °F')).toBeInTheDocument();
  });
});
