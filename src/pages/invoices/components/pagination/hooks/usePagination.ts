import { useState, useCallback } from "react";

export interface PaginationState {
  currentPage: number;
  perPage: number;
  totalPages: number;
  totalEntries: number;
}

type PaginationData = Pick<PaginationState, "totalPages" | "totalEntries">;

export interface PaginationBaseActions {
  setCurrentPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
}

export interface PaginationAdvancedActions {
  setPaginationData: (data: PaginationData) => void;
  goToNextPage: () => void;
  goToPrevPage: () => void;
  goToFirstPage: () => void;
  goToLastPage: () => void;
  resetPagination: () => void;
}

export type UsePagination = PaginationState & PaginationBaseActions & PaginationAdvancedActions;

/**
 * Custom hook for managing pagination state and actions.
 *
 * This hook does not use `useMemo` for the return object because all functions are already
 * memoized with `useCallback`, which maintains their referential equality across renders.
 *
 * Additionally, the return object is designed to be destructured rather than spread as props
 * (e.g., avoid `<Pagination {...pagination} />`). Passing individual values directly
 * (e.g., `<Pagination currentPage={currentPage} onPageChange={setCurrentPage} />`)
 * is preferred as it:
 * - Makes prop dependencies explicit and easier to track
 * - Avoids unnecessary re-renders in memoized child components
 * - Eliminates the need for additional `memo()` wrappers to prevent reference recreation
 * - Improves code readability and maintainability
 */
export const usePagination = (initialPerPage: number = 10): UsePagination => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPageState] = useState(initialPerPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);

  const setPerPage = useCallback((newPerPage: number) => {
    if (newPerPage > 0) {
      setPerPageState(newPerPage);
      setCurrentPage(1);
    }
  }, []);

  const setPaginationData = useCallback((data: PaginationData) => {
    setTotalPages(data.totalPages);
    setTotalEntries(data.totalEntries);
  }, []);

  const goToNextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const goToPrevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToFirstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const goToLastPage = useCallback(() => {
    setCurrentPage(totalPages);
  }, [totalPages]);

  const resetPagination = useCallback(() => {
    setCurrentPage(1);
    setPerPageState(initialPerPage);
    setTotalPages(1);
    setTotalEntries(0);
  }, [initialPerPage]);

  return {
    currentPage,
    perPage,
    totalPages,
    totalEntries,
    setCurrentPage,
    setPerPage,
    setPaginationData,
    goToNextPage,
    goToPrevPage,
    goToFirstPage,
    goToLastPage,
    resetPagination,
  };
};
