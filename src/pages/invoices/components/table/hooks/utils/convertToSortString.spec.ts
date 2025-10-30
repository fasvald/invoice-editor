import { describe, it, expect } from "vitest";

import { convertToSortString } from "./convertToSortString.ts";

import type { SortItem } from "../useSort.ts";

describe("convertToSortString", () => {
  it("should return empty string for empty array", () => {
    const result = convertToSortString([]);

    expect(result).toBe("");
  });

  it("should convert single ascending sort to +field format", () => {
    const sortList: SortItem[] = [{ field: "id", direction: "asc" }];
    const result = convertToSortString(sortList);

    expect(result).toBe("+id");
  });

  it("should convert single descending sort to -field format", () => {
    const sortList: SortItem[] = [{ field: "name", direction: "desc" }];
    const result = convertToSortString(sortList);

    expect(result).toBe("-name");
  });

  it("should convert multiple sorts with mixed directions", () => {
    const sortList: SortItem[] = [
      { field: "id", direction: "asc" },
      { field: "total", direction: "desc" },
    ];
    const result = convertToSortString(sortList);

    expect(result).toBe("+id,-total");
  });

  it("should convert multiple ascending sorts", () => {
    const sortList: SortItem[] = [
      { field: "firstName", direction: "asc" },
      { field: "lastName", direction: "asc" },
    ];
    const result = convertToSortString(sortList);

    expect(result).toBe("+firstName,+lastName");
  });

  it("should convert multiple descending sorts", () => {
    const sortList: SortItem[] = [
      { field: "createdAt", direction: "desc" },
      { field: "updatedAt", direction: "desc" },
    ];
    const result = convertToSortString(sortList);

    expect(result).toBe("-createdAt,-updatedAt");
  });

  it("should handle three or more sort items correctly", () => {
    const sortList: SortItem[] = [
      { field: "priority", direction: "desc" },
      { field: "status", direction: "asc" },
      { field: "date", direction: "desc" },
    ];
    const result = convertToSortString(sortList);

    expect(result).toBe("-priority,+status,-date");
  });
});
