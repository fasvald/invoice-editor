import { memo, type JSX } from "react";

import type { Invoice } from "@/api/index.ts";

import { useTableContext } from "./context.ts";

interface TableBodyProps {
  emptyMessage?: string;
  loadingMessage?: string;
  onClickEdit?: (item: Invoice) => void;
}

function TableBodyBase({
  emptyMessage = "No data found.",
  loadingMessage = "Loading data...",
  onClickEdit,
}: TableBodyProps = {}): JSX.Element {
  const { columns, data, isLoading } = useTableContext();

  if (isLoading) {
    return (
      <tbody>
        <tr>
          <td colSpan={columns.length} className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">{loadingMessage}</span>
            </div>
          </td>
        </tr>
      </tbody>
    );
  }

  if (data.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={columns.length} className="text-center py-5">
            <p className="text-muted mb-0">{emptyMessage}</p>
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {data.map((item) => (
        <tr key={item.id}>
          {columns.map((column) => (
            <td key={column.id} className={column.className}>
              {column.render(item, onClickEdit)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export const TableBody = memo(TableBodyBase);
