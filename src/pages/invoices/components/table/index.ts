import { Table as TableRoot } from "./Table.tsx";
import { TableBody } from "./TableBody.tsx";
import { TableHeader } from "./TableHeader.tsx";

export const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Body: TableBody,
});

export { useTableContext } from "./context.ts";
export type { TableColumnConfig } from "./config/tableColumnConfig.tsx";
