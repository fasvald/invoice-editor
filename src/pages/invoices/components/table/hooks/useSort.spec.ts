import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import { useSort } from "./useSort.ts";

describe("useSort", () => {
  describe("initialization", () => {
    it("should initialize with empty sortList and provide required functions", () => {
      const { result } = renderHook(() => useSort());

      expect(result.current.sortList).toEqual([]);
      expect(typeof result.current.toggleSort).toBe("function");
      expect(typeof result.current.getSortState).toBe("function");
    });
  });

  describe("single column sort cycle", () => {
    it("should cycle through: not sorted → asc → desc → removed → asc", () => {
      const onSort = vi.fn();
      const { result } = renderHook(() => useSort(onSort));

      // First click: add ascending
      act(() => result.current.toggleSort("id"));
      expect(result.current.sortList).toEqual([{ field: "id", direction: "asc" }]);
      expect(onSort).toHaveBeenCalledWith("+id");

      // Second click: change to descending
      act(() => result.current.toggleSort("id"));
      expect(result.current.sortList).toEqual([{ field: "id", direction: "desc" }]);
      expect(onSort).toHaveBeenCalledWith("-id");

      // Third click: remove from sort
      act(() => result.current.toggleSort("id"));
      expect(result.current.sortList).toEqual([]);
      expect(onSort).toHaveBeenCalledWith("");

      // Fourth click: cycle back to ascending
      act(() => result.current.toggleSort("id"));
      expect(result.current.sortList).toEqual([{ field: "id", direction: "asc" }]);
      expect(onSort).toHaveBeenCalledWith("+id");
    });

    it("should not update state when onSort callback is not provided", () => {
      const { result } = renderHook(() => useSort());

      act(() => result.current.toggleSort("id"));

      expect(result.current.sortList).toEqual([]);
    });
  });

  describe("multi-column sorting", () => {
    it("should maintain and update multiple sorted columns independently", () => {
      const onSort = vi.fn();
      const { result } = renderHook(() => useSort(onSort));

      // Add two columns
      act(() => {
        result.current.toggleSort("id");
        result.current.toggleSort("name");
      });
      expect(result.current.sortList).toEqual([
        { field: "id", direction: "asc" },
        { field: "name", direction: "asc" },
      ]);
      expect(onSort).toHaveBeenLastCalledWith("+id,+name");

      // Change first column to desc, second stays unchanged
      act(() => result.current.toggleSort("id"));
      expect(result.current.sortList).toEqual([
        { field: "id", direction: "desc" },
        { field: "name", direction: "asc" },
      ]);
      expect(onSort).toHaveBeenLastCalledWith("-id,+name");

      // Remove first column, second stays unchanged
      act(() => result.current.toggleSort("id"));
      expect(result.current.sortList).toEqual([{ field: "name", direction: "asc" }]);
      expect(onSort).toHaveBeenLastCalledWith("+name");
    });
  });

  describe("getSortState", () => {
    it("should return null for unsorted columns", () => {
      const { result } = renderHook(() => useSort());

      expect(result.current.getSortState("id")).toBeNull();
    });

    it("should return correct sort state for sorted columns", () => {
      const onSort = vi.fn();
      const { result } = renderHook(() => useSort(onSort));

      act(() => {
        result.current.toggleSort("id");
        result.current.toggleSort("name");
      });

      expect(result.current.getSortState("id")).toEqual({
        field: "id",
        direction: "asc",
      });
      expect(result.current.getSortState("name")).toEqual({
        field: "name",
        direction: "asc",
      });
      expect(result.current.getSortState("total")).toBeNull();
    });

    it("should return null after column is removed from sort", () => {
      const onSort = vi.fn();
      const { result } = renderHook(() => useSort(onSort));

      act(() => {
        result.current.toggleSort("id");
        result.current.toggleSort("id");
        result.current.toggleSort("id"); // Remove
      });

      expect(result.current.getSortState("id")).toBeNull();
    });
  });
});
