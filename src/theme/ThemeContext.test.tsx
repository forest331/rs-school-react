import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

function TestConsumer() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle
      </button>
    </div>
  );
}

describe('ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    vi.clearAllMocks();
  });
  it('бросает ошибку при вызове useTheme вне ThemeProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<TestConsumer />)).toThrow('useTheme must be used within ThemeProvider');

    consoleSpy.mockRestore();
  });
  it("устанавливает начальную тему 'light', если localStorage пуст и prefers-color-scheme не dark", () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
  });
  it('читает начальную тему из localStorage, если там есть валидная запись', () => {
    localStorage.setItem('theme', 'dark');

    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
  });

  it('читает начальную тему из prefers-color-scheme, если localStorage пуст', () => {
    vi.spyOn(window, 'matchMedia').mockImplementationOnce((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
  });
  it('переключает тему при вызове toggleTheme', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    );

    const themeValue = screen.getByTestId('theme-value');
    const button = screen.getByRole('button', { name: 'Toggle' });

    expect(themeValue).toHaveTextContent('light');

    await user.click(button);
    expect(themeValue).toHaveTextContent('dark');

    await user.click(button);
    expect(themeValue).toHaveTextContent('light');
  });

  it('ставит и обновляет атрибут data-theme на document.documentElement', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
  it('обновляет localStorage при смене темы', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    );

    expect(localStorage.getItem('theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(localStorage.getItem('theme')).toBe('dark');
  });
});
