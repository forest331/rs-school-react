import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('renders controlled input and unit selector', () => {
    render(
      <SearchBar
        query="London"
        units="metric"
        onQueryChange={vi.fn()}
        onUnitsChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByDisplayValue('London')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('metric');
  });

  it('calls onQueryChange on input change', async () => {
    const onQueryChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SearchBar
        query=""
        units="metric"
        onQueryChange={onQueryChange}
        onUnitsChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    await user.type(screen.getByRole('textbox'), 'Paris');

    expect(onQueryChange).toHaveBeenCalledWith('P');
    expect(onQueryChange).toHaveBeenLastCalledWith('s');
  });

  it('calls onUnitsChange when a unit is selected', async () => {
    const onUnitsChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SearchBar
        query=""
        units="metric"
        onQueryChange={vi.fn()}
        onUnitsChange={onUnitsChange}
        onSubmit={vi.fn()}
      />,
    );

    await user.selectOptions(screen.getByRole('combobox'), 'imperial');

    expect(onUnitsChange).toHaveBeenCalledWith('imperial');
  });

  it('submits the form with preventDefault and calls onSubmit', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(
      <SearchBar
        query="London"
        units="metric"
        onQueryChange={vi.fn()}
        onUnitsChange={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables the button and changes the label while loading', () => {
    render(
      <SearchBar
        query="London"
        units="metric"
        isLoading
        onQueryChange={vi.fn()}
        onUnitsChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveTextContent(/Searching/u);
  });
});
