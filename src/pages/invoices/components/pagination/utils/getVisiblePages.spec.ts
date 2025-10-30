import { describe, it, expect } from "vitest";

import { getVisiblePages } from "./getVisiblePages.ts";

describe("getVisiblePages", () => {
  describe("should show all pages when total is 5 or less", () => {
    it("should return single page", () => {
      expect(getVisiblePages(1, 1)).toEqual([1]);
    });

    it("should return all 2 pages", () => {
      expect(getVisiblePages(1, 2)).toEqual([1, 2]);
      expect(getVisiblePages(2, 2)).toEqual([1, 2]);
    });

    it("should return all 3 pages", () => {
      expect(getVisiblePages(1, 3)).toEqual([1, 2, 3]);
      expect(getVisiblePages(2, 3)).toEqual([1, 2, 3]);
      expect(getVisiblePages(3, 3)).toEqual([1, 2, 3]);
    });

    it("should return all 4 pages", () => {
      expect(getVisiblePages(1, 4)).toEqual([1, 2, 3, 4]);
      expect(getVisiblePages(2, 4)).toEqual([1, 2, 3, 4]);
      expect(getVisiblePages(3, 4)).toEqual([1, 2, 3, 4]);
      expect(getVisiblePages(4, 4)).toEqual([1, 2, 3, 4]);
    });

    it("should return all 5 pages", () => {
      expect(getVisiblePages(1, 5)).toEqual([1, 2, 3, 4, 5]);
      expect(getVisiblePages(3, 5)).toEqual([1, 2, 3, 4, 5]);
      expect(getVisiblePages(5, 5)).toEqual([1, 2, 3, 4, 5]);
    });
  });

  describe("should show start pattern when current page is at start", () => {
    it("should show [1][2][3][...][10] when on page 1", () => {
      expect(getVisiblePages(1, 10)).toEqual([1, 2, 3, null, 10]);
    });

    it("should show [1][2][3][...][10] when on page 2", () => {
      expect(getVisiblePages(2, 10)).toEqual([1, 2, 3, null, 10]);
    });

    it("should show [1][2][3][...][100] for large total", () => {
      expect(getVisiblePages(1, 100)).toEqual([1, 2, 3, null, 100]);
      expect(getVisiblePages(2, 100)).toEqual([1, 2, 3, null, 100]);
    });
  });

  describe("should show end pattern when current page is at end", () => {
    it("should show [1][...][8][9][10] when on page 10", () => {
      expect(getVisiblePages(10, 10)).toEqual([1, null, 8, 9, 10]);
    });

    it("should show [1][...][8][9][10] when on page 9", () => {
      expect(getVisiblePages(9, 10)).toEqual([1, null, 8, 9, 10]);
    });

    it("should show [1][...][98][99][100] for large total", () => {
      expect(getVisiblePages(100, 100)).toEqual([1, null, 98, 99, 100]);
      expect(getVisiblePages(99, 100)).toEqual([1, null, 98, 99, 100]);
    });
  });

  describe("should show middle pattern when current page is in middle", () => {
    it("should show [1][...][5][...][10] when on page 5", () => {
      expect(getVisiblePages(5, 10)).toEqual([1, null, 5, null, 10]);
    });

    it("should show [1][...][3][...][10] when on page 3", () => {
      expect(getVisiblePages(3, 10)).toEqual([1, null, 3, null, 10]);
    });

    it("should show [1][...][4][...][10] when on page 4", () => {
      expect(getVisiblePages(4, 10)).toEqual([1, null, 4, null, 10]);
    });

    it("should show [1][...][8][...][10] when on page 8", () => {
      expect(getVisiblePages(8, 10)).toEqual([1, null, 8, null, 10]);
    });

    it("should show [1][...][50][...][100] for large total", () => {
      expect(getVisiblePages(50, 100)).toEqual([1, null, 50, null, 100]);
    });
  });

  describe("should handle boundary transitions correctly", () => {
    it("should transition from start to middle pattern at page 3", () => {
      expect(getVisiblePages(2, 10)).toEqual([1, 2, 3, null, 10]);
      expect(getVisiblePages(3, 10)).toEqual([1, null, 3, null, 10]);
    });

    it("should transition from middle to end pattern at page 9", () => {
      expect(getVisiblePages(8, 10)).toEqual([1, null, 8, null, 10]);
      expect(getVisiblePages(9, 10)).toEqual([1, null, 8, 9, 10]);
    });
  });

  describe("should always include first and last page", () => {
    it("should include page 1 and last page in all patterns", () => {
      const results = [getVisiblePages(1, 10), getVisiblePages(5, 10), getVisiblePages(10, 10)];

      results.forEach((result) => {
        expect(result[0]).toBe(1);
        expect(result[result.length - 1]).toBe(10);
      });
    });
  });
});
