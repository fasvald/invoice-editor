import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import { Filter } from "./Filter.tsx";

vi.mock("@/api/index.ts", () => ({
  useApi: vi.fn(),
}));

describe("Filter", () => {
  it("should render filter button", () => {
    const handleApply = vi.fn();

    render(<Filter onApplyFilters={handleApply} />);

    expect(screen.getByText("Filter")).toBeInTheDocument();
  });

  it("should open modal when filter button is clicked", async () => {
    const user = userEvent.setup();
    const handleApply = vi.fn();

    render(<Filter onApplyFilters={handleApply} />);

    await user.click(screen.getByText("Filter"));

    expect(screen.getByText("Filter Invoices")).toBeInTheDocument();
    expect(screen.getByText("Customer")).toBeInTheDocument();
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("Apply Filters")).toBeInTheDocument();
  });
});
