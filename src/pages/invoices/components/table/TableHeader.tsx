import { memo, type JSX } from "react";

import cn from "classnames";
import { Button } from "react-bootstrap";

import { useTableContext } from "./context.ts";
import { useSort } from "./hooks/useSort.ts";

function TableHeaderBase(): JSX.Element {
  const { columns, onSort } = useTableContext();
  const { toggleSort, getSortState } = useSort(onSort);

  return (
    <thead>
      <tr>
        {columns.map((column) => {
          const sortItem = getSortState(column.id);

          return (
            <th key={column.id} className={cn(column.headerClassName)}>
              <div className="d-flex align-items-center gap-2">
                <span>{column.label}</span>
                {column.isSortable && (
                  <Button
                    style={{ width: "13px", height: "19px" }}
                    className="p-0 text-decoration-none d-flex align-items-center justify-content-center"
                    variant="link"
                    size="sm"
                    onClick={() => toggleSort(column.id)}
                  >
                    {/* Show neutral arrow if not sorted, direction arrow if sorted */}
                    {!sortItem && <span className="text-muted">⇅</span>}
                    {sortItem && <span>{sortItem.direction === "asc" ? "↑" : "↓"}</span>}
                  </Button>
                )}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

export const TableHeader = memo(TableHeaderBase);
