import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherDetails } from './WeatherDetails';

describe('WeatherDetails', () => {
  it('renders metric temperature and description', () => {
    render(<WeatherDetails weather={{ tempC: 20, code: 0, fetchedAt: 1 }} units="metric" />);

    expect(screen.getByText('20 °C')).toBeInTheDocument();
    expect(screen.getByText('Clear sky ☀️')).toBeInTheDocument();
  });

  it('renders imperial temperature for imperial units', () => {
    render(<WeatherDetails weather={{ tempC: 20, code: 61, fetchedAt: 1 }} units="imperial" />);

    expect(screen.getByText('68 °F')).toBeInTheDocument();
    expect(screen.getByText('Rain 🌧️')).toBeInTheDocument();
  });

  it('shows Unknown for an unrecognized weather code', () => {
    render(<WeatherDetails weather={{ tempC: 0, code: 999, fetchedAt: 1 }} units="metric" />);

    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });
});
