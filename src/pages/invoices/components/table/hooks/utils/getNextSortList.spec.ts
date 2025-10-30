import { describe, it, expect } from "vitest";

import { getNextSortList } from "./getNextSortList.ts";

import type { SortItem } from "../useSort.ts";

describe("getNextSortList", () => {
  describe("when column is not currently sorted", () => {
    it("should add column with ascending direction to empty list", () => {
      const currentList: SortItem[] = [];
      const result = getNextSortList(currentList, "id");

      expect(result).toEqual([{ field: "id", direction: "asc" }]);
    });

    it("should add column with ascending direction to existing list", () => {
      const currentList: SortItem[] = [{ field: "name", direction: "desc" }];
      const result = getNextSortList(currentList, "id");

      expect(result).toEqual([
        { field: "name", direction: "desc" },
        { field: "id", direction: "asc" },
      ]);
    });

    it("should not mutate the original array when adding new column", () => {
      const currentList: SortItem[] = [{ field: "name", direction: "asc" }];
      const result = getNextSortList(currentList, "id");

      expect(result).not.toBe(currentList);
      expect(currentList).toEqual([{ field: "name", direction: "asc" }]);
    });
  });

  describe("when column is currently sorted ascending", () => {
    it("should change direction to descending", () => {
      const currentList: SortItem[] = [{ field: "id", direction: "asc" }];
      const result = getNextSortList(currentList, "id");

      expect(result).toEqual([{ field: "id", direction: "desc" }]);
    });

    it("should change only the target column to descending and preserve others", () => {
      const currentList: SortItem[] = [
        { field: "name", direction: "asc" },
        { field: "id", direction: "asc" },
        { field: "total", direction: "desc" },
      ];
      const result = getNextSortList(currentList, "id");

      expect(result).toEqual([
        { field: "name", direction: "asc" },
        { field: "id", direction: "desc" },
        { field: "total", direction: "desc" },
      ]);
    });

    it("should not mutate the original array when flipping direction", () => {
      const currentList: SortItem[] = [{ field: "id", direction: "asc" }];
      const result = getNextSortList(currentList, "id");

      expect(result).not.toBe(currentList);
      expect(currentList).toEqual([{ field: "id", direction: "asc" }]);
    });
  });

  describe("when column is currently sorted descending", () => {
    it("should remove column from sort list", () => {
      const currentList: SortItem[] = [{ field: "id", direction: "desc" }];
      const result = getNextSortList(currentList, "id");

      expect(result).toEqual([]);
    });

    it("should remove only the target column and preserve others", () => {
      const currentList: SortItem[] = [
        { field: "name", direction: "asc" },
        { field: "id", direction: "desc" },
        { field: "total", direction: "desc" },
      ];
      const result = getNextSortList(currentList, "id");

      expect(result).toEqual([
        { field: "name", direction: "asc" },
        { field: "total", direction: "desc" },
      ]);
    });

    it("should not mutate the original array when removing column", () => {
      const currentList: SortItem[] = [
        { field: "id", direction: "desc" },
        { field: "name", direction: "asc" },
      ];
      const result = getNextSortList(currentList, "id");

      expect(result).not.toBe(currentList);
      expect(currentList).toHaveLength(2);
    });
  });

  describe("complete sort cycle", () => {
    it("should cycle through: not sorted → asc → desc → removed", () => {
      let sortList: SortItem[] = [];

      // Click 1: not sorted → asc
      sortList = getNextSortList(sortList, "id");
      expect(sortList).toEqual([{ field: "id", direction: "asc" }]);

      // Click 2: asc → desc
      sortList = getNextSortList(sortList, "id");
      expect(sortList).toEqual([{ field: "id", direction: "desc" }]);

      // Click 3: desc → removed
      sortList = getNextSortList(sortList, "id");
      expect(sortList).toEqual([]);

      // Click 4: not sorted → asc (cycle repeats)
      sortList = getNextSortList(sortList, "id");
      expect(sortList).toEqual([{ field: "id", direction: "asc" }]);
    });
  });
});
