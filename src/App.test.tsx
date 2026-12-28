import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { renderWithProviders, screen } from './test-utils';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('рендерит Header с кнопкой переключения темы и меняет тему по клику', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    const toggleButton = screen.getByRole('button', {
      name: /Dark mode/iu,
    });
    expect(toggleButton).toBeInTheDocument();

    await user.click(toggleButton);

    expect(screen.getByRole('button', { name: /Light mode/iu })).toBeInTheDocument();
  });
});
