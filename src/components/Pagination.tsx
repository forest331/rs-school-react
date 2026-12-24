import { useNavigation, useSearchParams } from 'react-router';
import type { Info } from '../api/characters';
import { useState } from 'react';

interface PaginationProps {
  info: Info | null;
  page: number;
}

export function Pagination({ info, page }: PaginationProps) {
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const [isDebouncing, setIsDebouncing] = useState(false);

  const isLoading = navigation.state !== 'idle';

  if (!info) return null;

  const handlePageChange = (newPage: number) => {
    if (isDebouncing) return;
    setIsDebouncing(true);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(newPage));
      return next;
    });
    setTimeout(() => setIsDebouncing(false), 500);
  };

  return (
    <nav aria-label="Pagination">
      <button
        type="button"
        onClick={() => handlePageChange(page - 1)}
        disabled={!info.prev || isLoading || isDebouncing}
      >
        Previous
      </button>
      <span>{`Page ${page} of ${info.pages}`}</span>
      <button
        type="button"
        onClick={() => handlePageChange(page + 1)}
        disabled={!info.next || isLoading || isDebouncing}
      >
        Next
      </button>
    </nav>
  );
}
