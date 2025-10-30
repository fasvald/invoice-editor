import { render, screen, type RenderResult } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { TableContext } from "./context.ts";
import { TableHeader } from "./TableHeader.tsx";

import type { TableColumnConfig } from "./config/tableColumnConfig";

describe("TableHeader", () => {
  const mockColumns: TableColumnConfig[] = [
    {
      id: "id",
      label: "ID",
      headerClassName: "text-center",
      isSortable: true,
      render: (item) => item.id,
    },
    {
      id: "customer",
      label: "Customer",
      isSortable: false,
      render: (item) => item.customer?.first_name || "N/A",
    },
    {
      id: "total",
      label: "Total",
      headerClassName: "text-end",
      isSortable: true,
      render: (item) => item.total || "N/A",
    },
  ];

  const renderWithContext = (onSort = vi.fn()): RenderResult =>
    render(
      <TableContext.Provider
        value={{
          columns: mockColumns,
          data: [],
          isLoading: false,
          onSort,
        }}
      >
        <table>
          <TableHeader />
        </table>
      </TableContext.Provider>
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render all column headers", () => {
    renderWithContext();

    expect(screen.getByText("ID")).toBeInTheDocument();
    expect(screen.getByText("Customer")).toBeInTheDocument();
    expect(screen.getByText("Total")).toBeInTheDocument();
  });

  it("should apply headerClassName to columns", () => {
    const { container } = renderWithContext();

    const headers = container.querySelectorAll("th");
    expect(headers[0]).toHaveClass("text-center");
    expect(headers[2]).toHaveClass("text-end");
  });

  it("should show sort button only for sortable columns", () => {
    const { container } = renderWithContext();

    const sortButtons = container.querySelectorAll("button");
    expect(sortButtons).toHaveLength(2); // Only ID and Total are sortable
  });

  it("should show neutral arrow when column is not sorted", () => {
    renderWithContext();

    const neutralArrows = screen.getAllByText("⇅");
    expect(neutralArrows).toHaveLength(2); // Both sortable columns start unsorted
  });

  it("should change to ascending arrow after first click", async () => {
    const onSort = vi.fn();
    const user = userEvent.setup();
    renderWithContext(onSort);

    const sortButtons = screen.getAllByRole("button");
    await user.click(sortButtons[0]);

    expect(screen.getByText("↑")).toBeInTheDocument();
    expect(onSort).toHaveBeenCalledWith("+id");
  });

  it("should change to descending arrow after second click", async () => {
    const onSort = vi.fn();
    const user = userEvent.setup();
    renderWithContext(onSort);

    const sortButtons = screen.getAllByRole("button");

    // First click: ascending
    await user.click(sortButtons[0]);
    expect(screen.getByText("↑")).toBeInTheDocument();

    // Second click: descending
    await user.click(sortButtons[0]);
    expect(screen.getByText("↓")).toBeInTheDocument();
    expect(onSort).toHaveBeenLastCalledWith("-id");
  });

  it("should remove sort indicator after third click", async () => {
    const onSort = vi.fn();
    const user = userEvent.setup();
    renderWithContext(onSort);

    const sortButtons = screen.getAllByRole("button");

    // Click three times to cycle back to unsorted
    await user.click(sortButtons[0]);
    await user.click(sortButtons[0]);
    await user.click(sortButtons[0]);

    const neutralArrows = screen.getAllByText("⇅");
    expect(neutralArrows).toHaveLength(2); // Back to neutral
    expect(onSort).toHaveBeenLastCalledWith("");
  });

  it("should handle sorting multiple columns independently", async () => {
    const onSort = vi.fn();
    const user = userEvent.setup();
    renderWithContext(onSort);

    const sortButtons = screen.getAllByRole("button");

    // Sort first column (ID)
    await user.click(sortButtons[0]);
    expect(onSort).toHaveBeenCalledWith("+id");

    // Sort second column (Total)
    await user.click(sortButtons[1]);
    expect(onSort).toHaveBeenCalledWith("+id,+total");

    // Both should show ascending arrows
    const ascArrows = screen.getAllByText("↑");
    expect(ascArrows).toHaveLength(2);
  });

  it("should not call onSort when onSort is undefined", async () => {
    const user = userEvent.setup();

    render(
      <TableContext.Provider
        value={{
          columns: mockColumns,
          data: [],
          isLoading: false,
          onSort: undefined,
        }}
      >
        <table>
          <TableHeader />
        </table>
      </TableContext.Provider>
    );

    const sortButtons = screen.getAllByRole("button");
    await user.click(sortButtons[0]);

    // Should not throw error, just do nothing
    const neutralArrows = screen.getAllByText("⇅");
    expect(neutralArrows).toHaveLength(2); // Still neutral
  });
});
