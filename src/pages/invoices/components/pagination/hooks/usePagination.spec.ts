import { renderHook, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import { usePagination } from "./usePagination.ts";

describe("usePagination", () => {
  it("should initialize with default values", () => {
    const { result } = renderHook(() => usePagination());

    expect(result.current.currentPage).toBe(1);
    expect(result.current.perPage).toBe(10);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.totalEntries).toBe(0);
  });

  it("should initialize with custom perPage value", () => {
    const { result } = renderHook(() => usePagination(25));

    expect(result.current.perPage).toBe(25);
  });

  it("should set current page", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setCurrentPage(5);
    });

    expect(result.current.currentPage).toBe(5);
  });

  it("should set per page and reset to first page", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setCurrentPage(3);
      result.current.setPerPage(20);
    });

    expect(result.current.perPage).toBe(20);
    expect(result.current.currentPage).toBe(1);
  });

  it("should ignore invalid perPage value (zero or negative)", () => {
    const { result } = renderHook(() => usePagination(10));

    act(() => {
      result.current.setPerPage(0);
    });

    expect(result.current.perPage).toBe(10);

    act(() => {
      result.current.setPerPage(-5);
    });

    expect(result.current.perPage).toBe(10);
  });

  it("should set pagination data", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setPaginationData({
        totalPages: 10,
        totalEntries: 100,
      });
    });

    expect(result.current.totalPages).toBe(10);
    expect(result.current.totalEntries).toBe(100);
  });

  it("should go to next page", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setPaginationData({
        totalPages: 5,
        totalEntries: 50,
      });
    });

    act(() => {
      result.current.goToNextPage();
    });

    expect(result.current.currentPage).toBe(2);

    act(() => {
      result.current.goToNextPage();
    });

    expect(result.current.currentPage).toBe(3);
  });

  it("should not go beyond last page when going next", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setPaginationData({
        totalPages: 3,
        totalEntries: 30,
      });
    });

    act(() => {
      result.current.setCurrentPage(3);
    });

    act(() => {
      result.current.goToNextPage();
    });

    expect(result.current.currentPage).toBe(3);
  });

  it("should go to previous page", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setCurrentPage(3);
    });

    act(() => {
      result.current.goToPrevPage();
    });

    expect(result.current.currentPage).toBe(2);
  });

  it("should not go below page 1 when going previous", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.goToPrevPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it("should go to first page", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setCurrentPage(5);
    });

    act(() => {
      result.current.goToFirstPage();
    });

    expect(result.current.currentPage).toBe(1);
  });

  it("should go to last page", () => {
    const { result } = renderHook(() => usePagination());

    act(() => {
      result.current.setPaginationData({
        totalPages: 10,
        totalEntries: 100,
      });
    });

    act(() => {
      result.current.goToLastPage();
    });

    expect(result.current.currentPage).toBe(10);
  });

  it("should reset pagination to initial state", () => {
    const { result } = renderHook(() => usePagination(15));

    act(() => {
      result.current.setCurrentPage(5);
      result.current.setPerPage(25);
      result.current.setPaginationData({
        totalPages: 10,
        totalEntries: 100,
      });
    });

    act(() => {
      result.current.resetPagination();
    });

    expect(result.current.currentPage).toBe(1);
    expect(result.current.perPage).toBe(15);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.totalEntries).toBe(0);
  });

  it("should maintain stable function references across renders", () => {
    const { result, rerender } = renderHook(() => usePagination());

    const firstRenderFunctions = {
      setCurrentPage: result.current.setCurrentPage,
      setPerPage: result.current.setPerPage,
      setPaginationData: result.current.setPaginationData,
      goToNextPage: result.current.goToNextPage,
      goToPrevPage: result.current.goToPrevPage,
      goToFirstPage: result.current.goToFirstPage,
      goToLastPage: result.current.goToLastPage,
      resetPagination: result.current.resetPagination,
    };

    // Trigger a re-render
    rerender();

    expect(result.current.setCurrentPage).toBe(firstRenderFunctions.setCurrentPage);
    expect(result.current.setPerPage).toBe(firstRenderFunctions.setPerPage);
    expect(result.current.setPaginationData).toBe(firstRenderFunctions.setPaginationData);
    expect(result.current.goToNextPage).toBe(firstRenderFunctions.goToNextPage);
    expect(result.current.goToPrevPage).toBe(firstRenderFunctions.goToPrevPage);
    expect(result.current.goToFirstPage).toBe(firstRenderFunctions.goToFirstPage);
    expect(result.current.goToLastPage).toBe(firstRenderFunctions.goToLastPage);
    expect(result.current.resetPagination).toBe(firstRenderFunctions.resetPagination);
  });
});
