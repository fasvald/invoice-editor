/* State Management Improvement:
 * Currently using local component state. For production, consider:
 * - Zustand: Lightweight, minimal boilerplate, good for simple global state
 * - TanStack Query: Ideal for server state sync, caching, and optimistic updates
 * - Redux Toolkit: If complex state logic and middleware are needed
 *
 * Since the backend serves as the source of truth, TanStack Query would be the best fit
 * to handle server-client state synchronization, but avoiding new dependencies for this demo.
 * This is a clear area for enhancement in a production environment.
 */

import { useEffect, useCallback, useState, type JSX } from "react";

import { useNavigate } from "react-router-dom";

import { useApi } from "@/api/index.ts";
import type { Invoice } from "@/api/index.ts";
import { extractErrorMessage } from "@/utils/extractErrorMessage.ts";

import { Filter } from "./components/filter/Filter.tsx";
import { usePagination } from "./components/pagination/hooks/usePagination.ts";
import { Pagination } from "./components/pagination/Pagination.tsx";
import { invoicesTableColumnConfig } from "./components/table/config/tableColumnConfig.tsx";
import { Table } from "./components/table/index.ts";

import type { FilterItem } from "./components/filter/buildFilterArray.ts";

type Status = "idle" | "loading" | "loaded" | "error";

const defaultItemsPerPage = 5;

export function InvoiceListPage(): JSX.Element {
  const api = useApi();
  const navigate = useNavigate();

  const {
    currentPage,
    perPage,
    totalPages,
    totalEntries,
    setPaginationData,
    setCurrentPage,
    setPerPage,
  } = usePagination(defaultItemsPerPage);

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filters, setFilters] = useState<FilterItem[]>([]);
  const [sortOrderString, setSortOrderString] = useState<string>("");

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const handleApplyFilters = useCallback(
    (newFilters: FilterItem[]) => {
      setFilters(newFilters);
      // Reset to page 1 when applying filters
      setCurrentPage(1);
    },
    [setCurrentPage]
  );

  const handleClearFilters = useCallback(() => {
    setFilters([]);
    // Reset to page 1 when clearing filters
    setCurrentPage(1);
  }, [setCurrentPage]);

  // Sort callback - receives sort string like "+id", "-total", "+id,-total", or ""
  const handleSort = useCallback(
    (sortOrderString: string) => {
      setSortOrderString(sortOrderString);
      // Reset to page 1 when clearing filters
      setCurrentPage(1);
    },
    [setCurrentPage]
  );

  const handleClickEdit = useCallback(
    (invoice: Invoice) => {
      navigate(`/invoice/${invoice.id}`);
    },
    [navigate]
  );

  useEffect(() => {
    const fetchInvoices = async (): Promise<void> => {
      try {
        setStatus("loading");
        setError("");

        const res = await api.getInvoices({
          page: currentPage,
          per_page: perPage,
          filter: JSON.stringify(filters),
          sort: sortOrderString,
        });

        if (res?.status !== 200) {
          throw new Error("Failed to load invoices");
        }

        // Use pagination data from server response
        if (res.data.pagination) {
          setPaginationData({
            totalPages: res.data.pagination.total_pages,
            totalEntries: res.data.pagination.total_entries,
          });
        }

        setInvoices(res.data.invoices);
        setStatus("loaded");
      } catch (err) {
        const errorMsg = extractErrorMessage(err);

        setStatus("error");
        setError(errorMsg);
      }
    };

    fetchInvoices();
  }, [api, currentPage, filters, perPage, setPaginationData, sortOrderString]);

  if (status === "error") {
    return (
      <div className="p-8 text-center">
        <p className="mt-2 text-gray-600">{error}</p>
      </div>
    );
  }

  // This element can be done as a compound component pattern to share like a context
  // and we could use it more efficient like <Table.PaginationControl> or <Table.Header> or <Table.Body>, etc.
  //
  // Additionally we could think about skeleton loading "to fight with FOUC render"
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Filter onApplyFilters={handleApplyFilters} onClearFilters={handleClearFilters} />
        <div className="ms-auto">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            perPage={perPage}
            totalEntries={totalEntries}
            setCurrentPage={setCurrentPage}
            setPerPage={setPerPage}
          />
        </div>
      </div>
      <Table
        columns={invoicesTableColumnConfig}
        data={invoices}
        isLoading={status === "loading"}
        onSort={handleSort}
      >
        <Table.Header />
        <Table.Body
          emptyMessage="No invoices found."
          loadingMessage="Loading invoices..."
          onClickEdit={handleClickEdit}
        />
      </Table>
    </>
  );
}
