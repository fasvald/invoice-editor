import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { useApi, type Client, type Product } from "@/api/index.ts";

import { ProductAutocomplete } from "./ProductAutocomplete.tsx";

vi.mock("@/api/index.ts", () => ({
  useApi: vi.fn(),
}));

describe("ProductAutocomplete", () => {
  const mockProducts = [
    { id: 1, label: "BMW X9999" },
    { id: 2, label: "WMB X7777" },
  ] as Product[];

  const mockApi = {
    getSearchProducts: vi.fn().mockResolvedValue({
      data: {
        products: mockProducts,
        pagination: { page: 1, total_pages: 1 },
      },
    }),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useApi).mockReturnValue(mockApi as unknown as Client);
  });

  it("should allow selecting a product", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<ProductAutocomplete value={null} onChange={handleChange} />);

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.type(input, "BMW");

    await waitFor(() => {
      expect(mockApi.getSearchProducts).toHaveBeenCalledWith(
        expect.objectContaining({ query: "BMW" })
      );
    });

    await waitFor(() => {
      expect(screen.getByText("BMW X9999")).toBeInTheDocument();
    });

    await user.click(screen.getByText("BMW X9999"));

    expect(handleChange).toHaveBeenCalled();
    expect(handleChange.mock.calls[0][0]).toMatchObject({ id: 1, label: "BMW X9999" });
  });
});
