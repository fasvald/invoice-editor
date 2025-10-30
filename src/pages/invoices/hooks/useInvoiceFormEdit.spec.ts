import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";

import type { Customer, Invoice, InvoiceLine } from "@/api/index.ts";

import { useInvoiceFormEdit } from "./useInvoiceFormEdit.ts";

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

describe("useInvoiceFormEdit", () => {
  const mockCustomer: Customer = {
    id: 1,
    first_name: "John",
  } as Customer;

  const mockInvoiceLines = [
    {
      id: 1,
      product_id: 100,
      quantity: 5,
      label: "Product 1",
      unit: "piece",
      vat_rate: "20",
      price: "10.00",
      tax: "2.00",
    },
    {
      id: 2,
      product_id: 200,
      quantity: 3,
      label: "Product 2",
      unit: "piece",
      vat_rate: "20",
      price: "20.00",
      tax: "4.00",
    },
  ] as unknown as InvoiceLine[];

  const mockInvoice: Invoice = {
    id: 1,
    customer_id: 1,
    finalized: false,
    paid: false,
    date: "2025-01-15",
    deadline: "2025-01-30",
    invoice_lines: mockInvoiceLines,
  } as Invoice;

  beforeEach(() => {
    vi.clearAllMocks();
    mockNanoidInstance.reset();
  });

  it("should initialize with existing invoice data", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    expect(result.current.invoiceLines.size).toBe(2);
    expect(result.current.invoice.id).toBe(1);
    expect(result.current.invoice.customer_id).toBe(1);
    expect(result.current.invoice.finalized).toBe(false);
    expect(result.current.invoice.paid).toBe(false);
    expect(result.current.invoice.date).toBe("2025-01-15");
    expect(result.current.invoice.deadline).toBe("2025-01-30");
  });

  it("should initialize with existing lines having correct keys", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    const keys = Array.from(result.current.invoiceLines.keys());
    expect(keys).toContain("existing_1");
    expect(keys).toContain("existing_2");
  });

  it("should update invoice fields", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    act(() => {
      result.current.updateInvoice("finalized", true);
      result.current.updateInvoice("paid", true);
      result.current.updateInvoice("deadline", "2025-02-15");
    });

    expect(result.current.invoice.finalized).toBe(true);
    expect(result.current.invoice.paid).toBe(true);
    expect(result.current.invoice.deadline).toBe("2025-02-15");
  });

  it("should add new invoice line with temp key", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    act(() => {
      result.current.addInvoiceLine();
    });

    expect(result.current.invoiceLines.size).toBe(3);

    const keys = Array.from(result.current.invoiceLines.keys());
    const tempKey = keys.find((k) => k.startsWith("temp_"));
    expect(tempKey).toMatch(/^temp_mock-id-\d+$/);

    const newLine = result.current.invoiceLines.get(tempKey!);
    expect(newLine?.product_id).toBe(0);
  });

  it("should update existing invoice line fields", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    const key = "existing_1";

    act(() => {
      result.current.updateInvoiceLine(key, "quantity", 10);
      result.current.updateInvoiceLine(key, "price", "15.00");
    });

    const updatedLine = result.current.invoiceLines.get(key);
    expect(updatedLine?.quantity).toBe(10);
    expect(updatedLine?.price).toBe("15.00");
  });

  it("should mark existing line for deletion when removed", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    const keyToRemove = "existing_1";

    act(() => {
      result.current.removeInvoiceLine(keyToRemove);
    });

    const deletedLine = result.current.invoiceLines.get(keyToRemove);
    expect(deletedLine?._destroy).toBe(true);

    // Check visible lines (filter out _destroy)
    const visibleLines = Array.from(result.current.invoiceLines.values()).filter(
      (line) => !line._destroy
    );
    expect(visibleLines).toHaveLength(1);

    // Check that _destroy line is in attributes
    const attributes = result.current.invoice.invoice_lines_attributes;
    const deletedInAttributes = attributes?.find((line) => line.id === 1);
    expect(deletedInAttributes?._destroy).toBe(true);
  });

  it("should remove new line completely when removed", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    act(() => {
      result.current.addInvoiceLine();
    });

    expect(result.current.invoiceLines.size).toBe(3);

    const keys = Array.from(result.current.invoiceLines.keys());
    const newLineKey = keys.find((k) => k.startsWith("temp_"))!;

    act(() => {
      result.current.removeInvoiceLine(newLineKey);
    });

    expect(result.current.invoiceLines.size).toBe(2);
    expect(result.current.invoiceLines.has(newLineKey)).toBe(false);

    const attributes = result.current.invoice.invoice_lines_attributes;
    expect(attributes).toHaveLength(2);
  });

  it("should include _key in invoice_lines_attributes", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    const attributes = result.current.invoice.invoice_lines_attributes;

    expect(attributes).toBeDefined();
    if (attributes && attributes.length > 0) {
      attributes.forEach((line) => {
        expect(line).toHaveProperty("_key");
      });
    }
  });

  it("should return true for canAddNewLine when last line is complete", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    expect(result.current.canAddNewLine()).toBe(true);
  });

  it("should return false for canAddNewLine when last line is incomplete", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    act(() => {
      result.current.addInvoiceLine();
    });

    expect(result.current.canAddNewLine()).toBe(false);
  });

  it("should reset all state to original values", () => {
    const { result } = renderHook(() => useInvoiceFormEdit(mockInvoice, mockCustomer));

    act(() => {
      result.current.updateInvoice("finalized", true);
      result.current.updateInvoice("paid", true);
      result.current.addInvoiceLine();
      result.current.removeInvoiceLine("existing_1");
    });

    expect(result.current.invoice.finalized).toBe(true);
    expect(result.current.invoiceLines.size).toBe(3);

    act(() => {
      result.current.resetForm();
    });

    expect(result.current.invoice.finalized).toBe(false);
    expect(result.current.invoice.paid).toBe(false);
    expect(result.current.invoiceLines.size).toBe(2);

    const line1 = result.current.invoiceLines.get("existing_1");
    expect(line1?._destroy).toBeUndefined();
  });
});
