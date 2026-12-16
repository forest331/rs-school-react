import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WeatherCard } from './WeatherCard';
import type { SearchResult } from '../types';

const result: SearchResult = {
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  weather: { tempC: 20, code: 0, fetchedAt: 1 },
};

describe('WeatherCard', () => {
  it('renders city name, temperature and description', () => {
    render(<WeatherCard result={result} isSaved={false} onSave={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('20 °C')).toBeInTheDocument();
    expect(screen.getByText('Clear sky ☀️')).toBeInTheDocument();
  });

  it('shows an enabled Save button when not saved and calls onSave on click', async () => {
    const onSave = vi.fn();
    const user = userEvent.setup();
    render(<WeatherCard result={result} isSaved={false} onSave={onSave} />);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeEnabled();

    await user.click(button);

    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('disables the button and shows Saved when isSaved is true', () => {
    render(<WeatherCard result={result} isSaved onSave={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Saved' });
    expect(button).toBeDisabled();
  });

  it('uses imperial temperature when the result units are imperial', () => {
    render(
      <WeatherCard result={{ ...result, units: 'imperial' }} isSaved={false} onSave={vi.fn()} />,
    );

    expect(screen.getByText('68 °F')).toBeInTheDocument();
  });
});
