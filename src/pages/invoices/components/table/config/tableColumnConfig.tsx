import type { ReactNode } from "react";

import { Button } from "react-bootstrap";

import type { Invoice } from "@/api";
import { EditIcon } from "@/assets/icons/EditIcon.tsx";

export interface TableColumnConfig {
  id: string;
  label: string;
  className?: string;
  headerClassName?: string;
  isSortable?: boolean;
  render: (invoice: Invoice, onClickEdit?: (item: Invoice) => void) => ReactNode;
}

export const invoicesTableColumnConfig: TableColumnConfig[] = [
  {
    id: "actions",
    label: "Actions",
    className: "text-center",
    render: (item: Invoice, onClickEdit) => (
      <div className="d-flex gap-2 justify-content-center">
        <Button
          variant="success"
          size="sm"
          onClick={() => onClickEdit?.(item)}
          title="Edit"
          className="d-flex align-items-center justify-content-center"
          style={{ width: "36px", height: "36px" }}
        >
          <EditIcon />
        </Button>
      </div>
    ),
  },
  {
    id: "id",
    label: "Id",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => invoice.id ?? "N/A",
  },
  {
    id: "customer",
    label: "Customer",
    /**
     * NOTE: Backend limitation - sorting nested objects not supported
     */
    render: (invoice): ReactNode => {
      if (!invoice.customer?.first_name && !invoice.customer?.last_name) {
        return "N/A";
      }

      return `${invoice.customer?.first_name || ""} ${invoice.customer?.last_name || ""}`.trim();
    },
  },
  {
    id: "address",
    label: "Address",
    /**
     * NOTE: Backend limitation - sorting nested objects not supported
     */
    render: (invoice): ReactNode => {
      const { address, zip_code, city } = invoice.customer || {};

      if (!address && !zip_code && !city) {
        return "N/A";
      }

      const parts = [address, zip_code, city].filter(Boolean);

      return parts.join(", ");
    },
  },
  {
    id: "total",
    label: "Total",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => invoice.total || "N/A",
  },
  {
    id: "tax",
    label: "Tax",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => invoice.tax || "N/A",
  },
  {
    id: "finalized",
    label: "Finalized",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => (
      <span className={invoice.finalized ? "text-success" : "text-warning"}>
        {invoice.finalized ? "Yes" : "No"}
      </span>
    ),
  },
  {
    id: "paid",
    label: "Paid",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => (
      <span className={invoice.paid ? "text-success" : "text-danger"}>
        {invoice.paid ? "Yes" : "No"}
      </span>
    ),
  },
  {
    id: "date",
    label: "Date",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => invoice.date || "N/A",
  },
  {
    id: "deadline",
    label: "Deadline",
    className: "text-center",
    isSortable: true,
    render: (invoice): ReactNode => invoice.deadline || "N/A",
  },
  {
    id: "products",
    label: "Products",
    render: (invoice): ReactNode => {
      const products = invoice.invoice_lines
        ?.map((line) => line.product?.label)
        .filter(Boolean)
        .join(", ");

      return products || "N/A";
    },
  },
];
