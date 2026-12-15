import { useRef, useState, useCallback, useEffect } from 'react';
import type { SearchResult, Status, Units } from '../types';
import { searchWeatherByCity } from '../api';

interface Snapshot {
  city: string;
  units: Units;
  attemptId: number;
}

export function useWeatherSearch() {
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  const counter = useRef(0);
  const currentAttempt = useRef(0);

  const search = useCallback((city: string, units: Units) => {
    const trimmedCity = city.trim();
    if (!trimmedCity) {
      return;
    }
    setResult(null);
    setError(null);
    setStatus('loading');
    const nextId = ++counter.current;
    currentAttempt.current = nextId;
    setSnapshot({ city: trimmedCity, units, attemptId: nextId });
  }, []);
  useEffect(() => {
    if (!snapshot) return;
    const { city, units, attemptId } = snapshot;
    const controller = new AbortController();
    let cancelled = false;
    const { signal } = controller;

    async function loadWeather() {
      try {
        const res = await searchWeatherByCity(city, units, signal);
        if (cancelled || signal.aborted || currentAttempt.current !== attemptId) return;
        setResult(res);
        setStatus('success');
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        if (cancelled || signal.aborted || currentAttempt.current !== attemptId) return;
        setError(err instanceof Error ? err.message : 'Failed to load weather');
        setStatus('error');
      }
    }
    loadWeather();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [snapshot]);
  return { status, result, error, search };
}
