import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";

import { useInvoiceFormCreate } from "./useInvoiceFormCreate.ts";

interface NanoidMock {
  nanoid: Mock<() => string>;
  reset: () => void;
}

const createMockNanoid = (): NanoidMock => {
  let counter = 0;
  return {
    nanoid: vi.fn(() => `mock-id-${counter++}`),
    reset: (): void => {
      counter = 0;
    },
  };
};

const mockNanoidInstance = createMockNanoid();

vi.mock("nanoid", () => ({
  nanoid: (): string => mockNanoidInstance.nanoid(),
}));

describe("useInvoiceFormCreate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNanoidInstance.reset();
  });

  it("should initialize with empty state", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    expect(result.current.invoiceLines.size).toBe(0);
    expect(result.current.invoice).toEqual({
      customer_id: 0,
      finalized: false,
      paid: false,
      date: undefined,
      deadline: undefined,
      invoice_lines_attributes: [],
    });
  });

  it("should update invoice base fields", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.updateInvoiceBase("customer_id", 123);
      result.current.updateInvoiceBase("finalized", true);
      result.current.updateInvoiceBase("paid", true);
    });

    expect(result.current.invoice.customer_id).toBe(123);
    expect(result.current.invoice.finalized).toBe(true);
    expect(result.current.invoice.paid).toBe(true);
  });

  it("should add new invoice line with temp key", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    expect(result.current.invoiceLines.size).toBe(1);

    const keys = Array.from(result.current.invoiceLines.keys());
    expect(keys[0]).toMatch(/^temp_mock-id-0$/);

    const line = result.current.invoiceLines.get(keys[0]);
    expect(line?.product_id).toBe(0);
    expect(line?.quantity).toBeUndefined();
  });

  it("should update invoice line fields", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    const key = Array.from(result.current.invoiceLines.keys())[0];

    act(() => {
      result.current.updateInvoiceLine(key, "product_id", 100);
      result.current.updateInvoiceLine(key, "quantity", 5);
    });

    const line = result.current.invoiceLines.get(key);
    expect(line?.product_id).toBe(100);
    expect(line?.quantity).toBe(5);
  });

  it("should remove invoice line by key", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
      result.current.addInvoiceLine();
    });

    expect(result.current.invoiceLines.size).toBe(2);

    const keyToRemove = Array.from(result.current.invoiceLines.keys())[0];

    act(() => {
      result.current.removeInvoiceLine(keyToRemove);
    });

    expect(result.current.invoiceLines.size).toBe(1);
    expect(result.current.invoiceLines.has(keyToRemove)).toBe(false);
  });

  it("should include _key in invoice_lines_attributes", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    const key = Array.from(result.current.invoiceLines.keys())[0];

    act(() => {
      result.current.updateInvoiceLine(key, "product_id", 100);
      result.current.updateInvoiceLine(key, "quantity", 5);
    });

    const attributes = result.current.invoice.invoice_lines_attributes;

    expect(attributes).toHaveLength(1);
    expect(attributes[0]).toHaveProperty("_key");
    expect(attributes[0]._key).toMatch(/^temp_mock-id-0$/);
    expect(attributes[0].product_id).toBe(100);
    expect(attributes[0].quantity).toBe(5);
  });

  it("should return true for canAddNewLine when no lines exist", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    expect(result.current.canAddNewLine()).toBe(true);
  });

  it("should return false for canAddNewLine when last line is incomplete", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    expect(result.current.canAddNewLine()).toBe(false);
  });

  it("should return true for canAddNewLine when last line is complete", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    const key = Array.from(result.current.invoiceLines.keys())[0];

    act(() => {
      result.current.updateInvoiceLine(key, "product_id", 100);
      result.current.updateInvoiceLine(key, "quantity", 5);
    });

    expect(result.current.canAddNewLine()).toBe(true);
  });

  it("should reset all state to initial values", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.updateInvoiceBase("customer_id", 123);
      result.current.addInvoiceLine();
    });

    expect(result.current.invoiceLines.size).toBe(1);
    expect(result.current.invoice.customer_id).toBe(123);

    act(() => {
      result.current.resetForm();
    });

    expect(result.current.invoiceLines.size).toBe(0);
    expect(result.current.invoice.customer_id).toBe(0);
    expect(result.current.invoice.finalized).toBe(false);
    expect(result.current.invoice.paid).toBe(false);
  });

  it("should handle multiple updates to same line", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    const key = Array.from(result.current.invoiceLines.keys())[0];

    act(() => {
      result.current.updateInvoiceLine(key, "product_id", 100);
      result.current.updateInvoiceLine(key, "quantity", 5);
      result.current.updateInvoiceLine(key, "label", "Test Product");
      result.current.updateInvoiceLine(key, "unit", "piece");
      result.current.updateInvoiceLine(key, "vat_rate", "20");
      result.current.updateInvoiceLine(key, "price", "50.00");
      result.current.updateInvoiceLine(key, "tax", "10.00");
    });

    const line = result.current.invoiceLines.get(key);
    expect(line?.product_id).toBe(100);
    expect(line?.quantity).toBe(5);
    expect(line?.label).toBe("Test Product");
    expect(line?.unit).toBe("piece");
    expect(line?.vat_rate).toBe("20");
    expect(line?.price).toBe("50.00");
    expect(line?.tax).toBe("10.00");
  });

  it("should not update when value is the same", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
    });

    const key = Array.from(result.current.invoiceLines.keys())[0];
    const initialLine = result.current.invoiceLines.get(key);

    act(() => {
      result.current.updateInvoiceLine(key, "product_id", 0); // Same as initial
    });

    const unchangedLine = result.current.invoiceLines.get(key);
    expect(unchangedLine).toBe(initialLine); // Reference should be the same
  });

  it("should add multiple lines with unique keys", () => {
    const { result } = renderHook(() => useInvoiceFormCreate());

    act(() => {
      result.current.addInvoiceLine();
      result.current.addInvoiceLine();
      result.current.addInvoiceLine();
    });

    expect(result.current.invoiceLines.size).toBe(3);

    const keys = Array.from(result.current.invoiceLines.keys());
    expect(keys[0]).toBe("temp_mock-id-0");
    expect(keys[1]).toBe("temp_mock-id-1");
    expect(keys[2]).toBe("temp_mock-id-2");
  });
});
