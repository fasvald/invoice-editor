import { describe, it, expect } from "vitest";

import type { Customer, Product } from "@/api/index.ts";

import { buildFilterArray, defaultFilterState } from "./buildFilterArray.ts";

describe("buildFilterArray", () => {
  const mockCustomer = { id: 1, first_name: "John", last_name: "Doe" } as Customer;
  const mockProduct = { id: 2, label: "Product A" } as Product;

  it("should return empty array when no filters applied", () => {
    const result = buildFilterArray(null, null, defaultFilterState);

    expect(result).toEqual([]);
  });

  it("should build filter for customer", () => {
    const result = buildFilterArray(mockCustomer, null, defaultFilterState);

    expect(result).toEqual([{ field: "customer_id", operator: "eq", value: 1 }]);
  });

  it("should build filter for product", () => {
    const result = buildFilterArray(null, mockProduct, defaultFilterState);

    expect(result).toEqual([{ field: "invoice_lines.product_id", operator: "eq", value: 2 }]);
  });

  it("should build boolean filters correctly", () => {
    const result = buildFilterArray(null, null, {
      ...defaultFilterState,
      finalized: "yes",
      paid: "no",
    });

    expect(result).toEqual([
      { field: "finalized", operator: "eq", value: true },
      { field: "paid", operator: "eq", value: false },
    ]);
  });

  it("should build range filters correctly", () => {
    const result = buildFilterArray(null, null, {
      ...defaultFilterState,
      minTotal: "100",
      maxTotal: "500",
      dateFrom: "2024-01-01",
      dateTo: "2024-12-31",
    });

    expect(result).toEqual([
      { field: "date", operator: "gteq", value: "2024-01-01" },
      { field: "date", operator: "lteq", value: "2024-12-31" },
      { field: "total", operator: "gteq", value: 100 },
      { field: "total", operator: "lteq", value: 500 },
    ]);
  });

  it("should build combined filters correctly", () => {
    const result = buildFilterArray(mockCustomer, mockProduct, {
      ...defaultFilterState,
      finalized: "yes",
      paid: "yes",
      dateFrom: "2024-01-01",
      minTotal: "100",
    });

    expect(result).toEqual([
      { field: "customer_id", operator: "eq", value: 1 },
      { field: "invoice_lines.product_id", operator: "eq", value: 2 },
      { field: "finalized", operator: "eq", value: true },
      { field: "paid", operator: "eq", value: true },
      { field: "date", operator: "gteq", value: "2024-01-01" },
      { field: "total", operator: "gteq", value: 100 },
    ]);
  });
});
