import { createContext, useContext } from "react";

import type { Invoice } from "@/api/index.ts";

import type { TableColumnConfig } from "./config/tableColumnConfig.ts";

export interface TableContextValue {
  columns: TableColumnConfig[];
  data: Invoice[];
  isLoading: boolean;
  onSort?: (sort: string) => void;
}

export const TableContext = createContext<TableContextValue | null>(null);

export const useTableContext = (): TableContextValue => {
  const context = useContext(TableContext);

  if (!context) {
    throw new Error("Table compound components must be used within Table");
  }

  return context;
};
