import { useCallback, useState } from "react";

import { convertToSortString } from "./utils/convertToSortString.ts";
import { getNextSortList } from "./utils/getNextSortList.ts";

type SortDirection = "asc" | "desc";

export interface SortItem {
  field: string;
  direction: SortDirection;
}
interface UseSortReturn {
  sortList: SortItem[];
  /** Cycle sort state for a given column: none → asc → desc → none. */
  toggleSort: (columnId: string) => void;
  /** Get current sort state for a column (or null if not sorted). */
  getSortState: (columnId: string) => SortItem | null;
}

/**
 * Manage multi-column sorting state for tables.
 *
 * While the simplest approach would be a single sort string,
 * the backend supports multi-sort in the form `+total,-deadline`.
 * Therefore, we manage an array of sort items and derive the API string
 * (e.g., `[{field:'id',direction:'asc'},{field:'total',direction:'desc'}]` → `+id,-total`).
 *
 */
export function useSort(onSort?: (sortString: string) => void): UseSortReturn {
  /**
   * Tracks all active sorts in the order they were applied.
   * Example: [{ field: 'id', direction: 'asc' }, { field: 'total', direction: 'desc' }]
   */
  const [sortList, setSortList] = useState<SortItem[]>([]);

  /**
   * Toggle sort state for a column while preserving other column sorts.
   * Cycles: not sorted → ascending → descending → not sorted.
   */
  const toggleSort = useCallback(
    (columnId: string) => {
      if (!onSort) return;

      // Functional update prevents stale closures when batching state updates.
      setSortList((prevSortList) => {
        const newSortList = getNextSortList(prevSortList, columnId);
        const sortOrderString = convertToSortString(newSortList);

        console.info("Sorting column string:", sortOrderString);
        onSort(sortOrderString);

        return newSortList;
      });
    },
    [onSort]
  );

  /**
   * Get the current sort descriptor for a column.
   */
  const getSortState = useCallback(
    (columnId: string): SortItem | null => sortList.find((item) => item.field === columnId) || null,
    [sortList]
  );

  return { sortList, toggleSort, getSortState };
}
