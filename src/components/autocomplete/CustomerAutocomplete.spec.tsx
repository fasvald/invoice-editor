import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { useApi, type Client, type Customer } from "@/api/index.ts";

import { CustomerAutocomplete } from "./CustomerAutocomplete.tsx";

vi.mock("@/api/index.ts", () => ({
  useApi: vi.fn(),
}));

describe("CustomerAutocomplete", () => {
  const mockCustomers = [
    { id: 1, first_name: "John", last_name: "Doe" },
    { id: 2, first_name: "Jane", last_name: "Smith" },
  ] as Customer[];

  const mockApi = {
    getSearchCustomers: vi.fn().mockResolvedValue({
      data: {
        customers: mockCustomers,
        pagination: { page: 1, total_pages: 1 },
      },
    }),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useApi).mockReturnValue(mockApi as unknown as Client);
  });

  it("should allow selecting a customer", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<CustomerAutocomplete value={null} onChange={handleChange} />);

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.type(input, "John");

    await waitFor(() => {
      expect(mockApi.getSearchCustomers).toHaveBeenCalledWith(
        expect.objectContaining({ query: "John" })
      );
    });

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    await user.click(screen.getByText("John Doe"));

    expect(handleChange).toHaveBeenCalled();
    expect(handleChange.mock.calls[0][0]).toMatchObject({
      id: 1,
      first_name: "John",
      last_name: "Doe",
    });
  });
});
