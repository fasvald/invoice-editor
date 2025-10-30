import { render, screen, type RenderResult } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { Invoice } from "@/api/index.ts";

import { TableContext } from "./context.ts";
import { TableBody } from "./TableBody.tsx";

import type { TableColumnConfig } from "./config/tableColumnConfig";

describe("TableBody", () => {
  const mockColumns: TableColumnConfig[] = [
    {
      id: "id",
      label: "ID",
      render: (item: Invoice) => item.id,
    },
    {
      id: "total",
      label: "Total",
      className: "text-end",
      render: (item: Invoice) => item.total || "-",
    },
  ];

  const mockData: Invoice[] = [
    {
      id: 1,
      customer_id: 100,
      finalized: true,
      paid: true,
      date: "2025-01-15",
      deadline: "2025-01-30",
      total: "1000.00",
      tax: "100.00",
      invoice_lines: [],
    },
    {
      id: 2,
      customer_id: 200,
      finalized: false,
      paid: false,
      date: "2025-01-16",
      deadline: "2025-01-31",
      total: "2000.00",
      tax: "200.00",
      invoice_lines: [],
    },
  ];

  const renderWithContext = (
    contextValue: { columns: TableColumnConfig[]; data: Invoice[]; isLoading: boolean },
    props = {}
  ): RenderResult =>
    render(
      <TableContext.Provider value={contextValue}>
        <table>
          <TableBody {...props} />
        </table>
      </TableContext.Provider>
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display loading spinner when isLoading is true", () => {
    renderWithContext({
      columns: mockColumns,
      data: [],
      isLoading: true,
    });

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("should display empty message when data is empty and not loading", () => {
    renderWithContext({
      columns: mockColumns,
      data: [],
      isLoading: false,
    });

    expect(screen.getByText("No data found.")).toBeInTheDocument();
  });

  it("should render correct number of rows and cells with data", () => {
    const { container } = renderWithContext({
      columns: mockColumns,
      data: mockData,
      isLoading: false,
    });

    const rows = container.querySelectorAll("tbody tr");
    const cells = container.querySelectorAll("tbody tr:first-child td");

    expect(rows).toHaveLength(2);
    expect(cells).toHaveLength(2);
  });

  it("should call render functions with item and callbacks", () => {
    const onClickEdit = vi.fn();
    const renderSpy = vi.fn((item: Invoice) => item.id);

    const columns: TableColumnConfig[] = [
      {
        id: "actions",
        label: "Actions",
        render: renderSpy,
      },
    ];

    renderWithContext(
      {
        columns,
        data: [mockData[0]],
        isLoading: false,
      },
      { onClickEdit }
    );

    expect(renderSpy).toHaveBeenCalledWith(mockData[0], onClickEdit);
  });

  it("should throw error when used outside TableContext", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      render(
        <table>
          <TableBody />
        </table>
      );
    }).toThrow("Table compound components must be used within Table");

    consoleError.mockRestore();
  });
});
