import type { SortItem } from "../useSort.ts";

/**
 * Determines next sort state when a column is clicked
 * Cycle: not sorted → ascending → descending → removed
 * So clicking 'id' when ascending changes it to descending
 */
export function getNextSortList(currentList: SortItem[], columnId: string): SortItem[] {
  const existing = currentList.find((item) => item.field === columnId);

  // Not sorted yet → add with ascending
  if (!existing) {
    return [...currentList, { field: columnId, direction: "asc" }];
  }

  // Currently ascending → flip to descending
  if (existing.direction === "asc") {
    return currentList.map((item) =>
      item.field === columnId ? { ...item, direction: "desc" } : item
    );
  }

  // Currently descending → remove from sort
  return currentList.filter((item) => item.field !== columnId);
}
