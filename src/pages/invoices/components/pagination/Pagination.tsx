import type React from "react";
import { memo, type JSX } from "react";

import { Pagination as PaginationControls, Form } from "react-bootstrap";

import { getVisiblePages } from "./utils/getVisiblePages.ts";

import type { PaginationBaseActions, PaginationState } from "./hooks/usePagination.ts";

export type PaginationControlsProps = PaginationState & PaginationBaseActions;

/**
 * Generic pagination component for handling pagination across different views or data sets.
 *
 * Prefer using the dedicated `usePagination` hook instead of passing pagination props
 * directly via spread syntax. This helps avoid unnecessary re-renders and prevents
 * potential cascade render triggers.
 */
function PaginationBase({
  currentPage,
  totalPages,
  perPage,
  totalEntries,
  setCurrentPage,
  setPerPage,
}: PaginationControlsProps): JSX.Element {
  const startItem = totalEntries === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const endItem = totalEntries === 0 ? 0 : Math.min(currentPage * perPage, totalEntries);

  const handlePerPageChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = Number(e.target.value);
    if (value > 0) setPerPage(value);
  };

  const visiblePages = getVisiblePages(currentPage, totalPages);

  return (
    <div
      className="d-flex justify-content-center align-items-center gap-4 flex-wrap"
      data-testid="pagination-container"
    >
      {totalPages > 1 && (
        <PaginationControls className="mb-0" data-testid="pagination-controls">
          <PaginationControls.First
            data-testid="pagination-first"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(1)}
          />
          <PaginationControls.Prev
            data-testid="pagination-prev"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          />
          {visiblePages.map((page, i) => {
            if (page === null) {
              return (
                <PaginationControls.Ellipsis
                  key={`ellipsis-${i}`}
                  data-testid={`pagination-ellipsis-${i}`}
                  disabled
                />
              );
            }

            return (
              <PaginationControls.Item
                key={page}
                data-testid={`pagination-page-${page}`}
                active={page === currentPage}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </PaginationControls.Item>
            );
          })}
          <PaginationControls.Next
            data-testid="pagination-next"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          />
          <PaginationControls.Last
            data-testid="pagination-last"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(totalPages)}
          />
        </PaginationControls>
      )}
      <div
        style={{ minWidth: "220px" }}
        className="text-nowrap text-center"
        data-testid="pagination-info"
      >
        Showing {startItem} to {endItem} of {totalEntries} items
      </div>
      <div className="d-flex align-items-center gap-2">
        <span className="text-nowrap">Items per page:</span>
        <Form.Control
          data-testid="pagination-per-page-input"
          type="number"
          value={perPage}
          min="1"
          style={{ width: "80px" }}
          onChange={handlePerPageChange}
        />
      </div>
    </div>
  );
}

export const Pagination = memo(PaginationBase);
