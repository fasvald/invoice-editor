import type { SortItem } from "../useSort.ts";

/**
 * Converts an array of sort objects into the API-compatible string format.
 * Example: [{ field: 'id', direction: 'asc' }, { field: 'total', direction: 'desc' }] → "+id,-total"
 */
export function convertToSortString(sortList: SortItem[]): string {
  return sortList
    .map(({ field, direction }) => `${direction === "asc" ? "+" : "-"}${field}`)
    .join(",");
}
