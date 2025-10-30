/**
 * Table component built using the compound component pattern
 * for more flexible and structured table composition.
 *
 * The table consists of separate subcomponents such as
 * `Table.Header` and `Table.Body`, with built-in support for sorting.
 *
 * While this might seem like an overcomplication at first,
 * it actually simplifies working with table structure, reusability,
 * and controlled behaviors within parent components.
 *
 * Pagination and filtering are intentionally excluded to keep the core
 * table component independent and lightweight.
 * If needed, a higher-level component (e.g., `TableWithPagination`)
 * can be composed using functional programming patterns such as currying or HOCs.
 */

import { memo, type JSX, type ReactNode } from "react";

import { Table as BootstrapTable } from "react-bootstrap";

import type { Invoice } from "@/api/index.ts";

import { TableContext, type TableContextValue } from "./context.ts";

import type { TableColumnConfig } from "./config/tableColumnConfig.tsx";

interface TableProps {
  columns: TableColumnConfig[];
  data: Invoice[];
  isLoading: boolean;
  children: ReactNode;
  className?: string;
  onSort?: TableContextValue["onSort"];
}

function TableBase({
  columns,
  data,
  isLoading,
  className = "",
  children,
  onSort,
}: TableProps): JSX.Element {
  return (
    <TableContext.Provider value={{ columns, data, isLoading, onSort }}>
      <BootstrapTable striped bordered hover responsive className={className}>
        {children}
      </BootstrapTable>
    </TableContext.Provider>
  );
}

export const Table = memo(TableBase);
