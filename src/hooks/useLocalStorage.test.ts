import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('useLocalStorage', () => {
  it('returns the initial value when the key is missing', () => {
    const { result } = renderHook(() => useLocalStorage('missing', 'initial'));

    expect(result.current.value).toBe('initial');
    expect(result.current.error).toBeNull();
  });

  it('does not write the initial value to storage on mount', () => {
    renderHook(() => useLocalStorage('missing', 'initial'));

    expect(localStorage.getItem('missing')).toBeNull();
  });

  it('reads and parses a valid JSON value from storage', () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Ada' }));

    const { result } = renderHook(() => useLocalStorage('user', { name: 'Anon' }));

    expect(result.current.value).toEqual({ name: 'Ada' });
    expect(result.current.error).toBeNull();
  });

  it('parses a stored null value correctly', () => {
    localStorage.setItem('nullable', 'null');

    const { result } = renderHook(() => useLocalStorage<string | null>('nullable', 'fallback'));

    expect(result.current.value).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('falls back to the initial value and exposes an error on corrupt JSON', () => {
    localStorage.setItem('corrupt', '{bad');

    const { result } = renderHook(() => useLocalStorage('corrupt', 'fallback'));

    expect(result.current.value).toBe('fallback');
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('falls back to the initial value and exposes an error when storage read throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('read boom');
    });

    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));

    expect(result.current.value).toBe('fallback');
    expect(result.current.error?.message).toBe('read boom');
  });

  it('wraps non-Error thrown values into an Error', () => {
    class NotAnError {
      toString() {
        return 'boom';
      }
    }

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new NotAnError();
    });

    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));

    expect(result.current.value).toBe('fallback');
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toContain('boom');
  });
  it('updates the value and persists it to storage', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'a'));

    act(() => {
      result.current.setValue('b');
    });

    expect(result.current.value).toBe('b');
    expect(localStorage.getItem('key')).toBe('"b"');
    expect(result.current.error).toBeNull();
  });

  it('persists objects and arrays as JSON', () => {
    const { result } = renderHook(() => useLocalStorage('obj', { a: 1 }));

    act(() => {
      result.current.setValue({ a: 2 });
    });

    expect(JSON.parse(localStorage.getItem('obj') ?? '')).toEqual({ a: 2 });
  });

  it('supports a functional updater and keeps the ref in sync across calls', () => {
    const { result } = renderHook(() => useLocalStorage('count', 1));

    act(() => {
      result.current.setValue((prev) => prev + 1);
    });
    act(() => {
      result.current.setValue((prev) => prev + 1);
    });

    expect(result.current.value).toBe(3);
    expect(localStorage.getItem('count')).toBe('3');
  });

  it('keeps the in-memory value and exposes an error when storage write fails', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'a'));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });

    act(() => {
      result.current.setValue('b');
    });

    expect(result.current.value).toBe('b');
    expect(result.current.error?.message).toBe('quota');
  });

  it('clears a previous read error after a successful write', () => {
    localStorage.setItem('key', '{bad');

    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));
    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.setValue('fixed');
    });

    expect(result.current.error).toBeNull();
    expect(result.current.value).toBe('fixed');
    expect(localStorage.getItem('key')).toBe('"fixed"');
  });

  it('reports a TypeError and skips storage when the value is not serializable', () => {
    const { result } = renderHook(() => useLocalStorage<unknown>('key', 'initial'));

    act(() => {
      result.current.setValue(() => Symbol('x'));
    });

    expect(typeof result.current.value).toBe('symbol');
    expect(result.current.error).toBeInstanceOf(TypeError);
    expect(localStorage.getItem('key')).toBeNull();
  });
});
