import { useNavigation, useSearchParams } from 'react-router';
import type { Info } from '../api/characters';

interface PaginationProps {
  info: Info | null;
  page: number;
}

export function Pagination({ info, page }: PaginationProps) {
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();

  const isLoading = navigation.state !== 'idle';

  if (!info) return null;

  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(newPage));
      return next;
    });
  };

  return (
    <nav aria-label="Pagination">
      <button
        type="button"
        onClick={() => handlePageChange(page - 1)}
        disabled={!info.prev || isLoading}
      >
        Previous
      </button>
      <span>{`Page ${page} of ${info.pages}`}</span>
      <button
        type="button"
        onClick={() => handlePageChange(page + 1)}
        disabled={!info.next || isLoading}
      >
        Next
      </button>
    </nav>
  );
}
