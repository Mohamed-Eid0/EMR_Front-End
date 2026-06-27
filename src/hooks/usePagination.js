import { useState, useCallback } from 'react';

export function usePagination(initial = { page: 1, pageSize: 20 }) {
  const [page, setPage] = useState(initial.page);
  const [pageSize, setPageSize] = useState(initial.pageSize);

  const reset = useCallback(() => setPage(1), []);

  return { page, pageSize, setPage, setPageSize, reset };
}
