import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import { Pagination, type PaginationControlsProps } from "./Pagination.tsx";

describe("Pagination", () => {
  const defaultProps: PaginationControlsProps = {
    currentPage: 1,
    totalPages: 10,
    perPage: 10,
    totalEntries: 100,
    setCurrentPage: vi.fn(),
    setPerPage: vi.fn(),
  };

  it("should display pagination info correctly", () => {
    render(<Pagination {...defaultProps} />);

    expect(screen.getByTestId("pagination-info")).toHaveTextContent("Showing 1 to 10 of 100 items");
  });

  it("should render pagination controls when totalPages > 1", () => {
    render(<Pagination {...defaultProps} />);

    expect(screen.getByTestId("pagination-first")).toBeInTheDocument();
    expect(screen.getByTestId("pagination-prev")).toBeInTheDocument();
    expect(screen.getByTestId("pagination-next")).toBeInTheDocument();
    expect(screen.getByTestId("pagination-last")).toBeInTheDocument();
  });

  it("should disable first and previous buttons on first page", () => {
    render(<Pagination {...defaultProps} currentPage={1} />);

    const firstButton = screen.getByTestId("pagination-first");
    const prevButton = screen.getByTestId("pagination-prev");
    const nextButton = screen.getByTestId("pagination-next");
    const lastButton = screen.getByTestId("pagination-last");

    expect(firstButton.parentElement).toHaveClass("disabled");
    expect(prevButton.parentElement).toHaveClass("disabled");
    expect(nextButton.parentElement).not.toHaveClass("disabled");
    expect(lastButton.parentElement).not.toHaveClass("disabled");
  });

  it("should call setCurrentPage when clicking page number", async () => {
    const user = userEvent.setup();
    const setCurrentPage = vi.fn();

    render(<Pagination {...defaultProps} setCurrentPage={setCurrentPage} />);

    await user.click(screen.getByTestId("pagination-page-2"));

    expect(setCurrentPage).toHaveBeenCalledWith(2);
  });

  it("should call setCurrentPage with 1 when clicking first button", async () => {
    const user = userEvent.setup();
    const setCurrentPage = vi.fn();

    render(<Pagination {...defaultProps} currentPage={5} setCurrentPage={setCurrentPage} />);

    await user.click(screen.getByTestId("pagination-first"));

    expect(setCurrentPage).toHaveBeenCalledWith(1);
  });

  it("should call setPerPage when changing items per page", async () => {
    const setPerPage = vi.fn();

    render(
      <Pagination
        currentPage={1}
        totalPages={5}
        perPage={5}
        totalEntries={100}
        setCurrentPage={vi.fn()}
        setPerPage={setPerPage}
      />
    );

    const input = screen.getByTestId("pagination-per-page-input");
    // Directly set the value and trigger change event
    fireEvent.change(input, { target: { value: "25" } });

    expect(setPerPage).toHaveBeenCalledWith(25);
    expect(setPerPage).toHaveBeenCalledTimes(1);
  });

  it("should render ellipsis in middle pattern", () => {
    render(<Pagination {...defaultProps} currentPage={5} totalPages={10} />);

    expect(screen.getByTestId("pagination-ellipsis-1")).toBeInTheDocument();
    expect(screen.getByTestId("pagination-ellipsis-3")).toBeInTheDocument();
  });
});
