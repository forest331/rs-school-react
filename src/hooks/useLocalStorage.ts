import { useState, useRef, useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export interface UseLocalStorageResult<T> {
  value: T;
  setValue: Dispatch<SetStateAction<T>>;
  error: Error | null;
}

interface StorageState<T> {
  value: T;
  error: Error | null;
}

const toError = (err: unknown): Error => (err instanceof Error ? err : new Error(String(err)));

export function useLocalStorage<T>(key: string, initialValue: T): UseLocalStorageResult<T> {
  const [state, setState] = useState<StorageState<T>>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        return { value: JSON.parse(raw) as T, error: null };
      }
      return { value: initialValue, error: null };
    } catch (err) {
      return { value: initialValue, error: toError(err) };
    }
  });

  const latestValue = useRef(state.value);
  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (updater) => {
      const prev = latestValue.current;
      const next = typeof updater === 'function' ? (updater as (prev: T) => T)(prev) : updater;
      latestValue.current = next;
      try {
        const serialized = JSON.stringify(next);
        if (typeof serialized !== 'string') {
          return setState({
            value: next,
            error: new TypeError('Cannot serialize value'),
          });
        }
        localStorage.setItem(key, serialized);
        setState({ value: next, error: null });
      } catch (err) {
        setState({ value: next, error: toError(err) });
      }
    },
    [key],
  );
  return { value: state.value, setValue, error: state.error };
}
