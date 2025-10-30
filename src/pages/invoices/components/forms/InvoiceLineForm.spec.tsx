import type { JSX } from "react";

import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { InvoiceLineCreatePayload, InvoiceLineUpdatePayload, Product } from "@/api/index.ts";

import { InvoiceLineForm, type InvoiceLineFormProps } from "./InvoiceLineForm.tsx";

vi.mock("./controls/index.ts", () => ({
  AutocompleteField: ({ label, disabled }: { label: string; disabled?: boolean }): JSX.Element => (
    <div data-testid="autocomplete-field" data-disabled={disabled}>
      {label}
    </div>
  ),
  IntegerField: ({ label, disabled }: { label: string; disabled?: boolean }): JSX.Element => (
    <div data-testid="integer-field" data-disabled={disabled}>
      {label}
    </div>
  ),
  NumberField: ({ label, disabled }: { label: string; disabled?: boolean }): JSX.Element => (
    <div data-testid="number-field" data-disabled={disabled}>
      {label}
    </div>
  ),
  SelectField: ({ label, disabled }: { label: string; disabled?: boolean }): JSX.Element => (
    <div data-testid="select-field" data-disabled={disabled}>
      {label}
    </div>
  ),
}));

vi.mock("@/components/index.ts", () => ({
  ProductAutocomplete: (): JSX.Element => <div>ProductAutocomplete</div>,
}));

vi.mock("@/utils/finance.ts", () => ({
  calculateTax: vi.fn((price: number, vatRate: number) => price * (vatRate / 100)),
}));

describe("InvoiceLineForm", () => {
  const mockProduct: Product = {
    id: 67,
    label: "Test Product",
  } as Product;

  const mockLine: InvoiceLineCreatePayload = {
    product_id: 67,
    label: "Test Product",
    quantity: 2,
    unit: "piece",
    vat_rate: "20",
    price: 100,
    tax: 20,
  };

  const mockCallbacks = {
    onFieldUpdate: vi.fn(),
    onInvoiceLineRemove: vi.fn(),
  };

  const defaultProps: InvoiceLineFormProps = {
    itemKey: "line-1",
    invoiceLine: mockLine,
    invoiceLineNumber: 1,
    defaultProduct: mockProduct,
    isDisabled: false,
    isFinalized: false,
    ...mockCallbacks,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Basic rendering tests
  it("should render all form fields with correct labels", () => {
    render(<InvoiceLineForm {...defaultProps} />);

    expect(screen.getByText("Product Line #1")).toBeInTheDocument();
    expect(screen.getByText("Product")).toBeInTheDocument();
    expect(screen.getByText("Quantity")).toBeInTheDocument();
    expect(screen.getByText("Unit")).toBeInTheDocument();
    expect(screen.getByText("VAT Rate")).toBeInTheDocument();
    expect(screen.getByText("Price")).toBeInTheDocument();
    expect(screen.getByText("Tax")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /remove/i })).toBeInTheDocument();
  });

  it("should render without default product", () => {
    render(<InvoiceLineForm {...defaultProps} defaultProduct={undefined} />);

    expect(screen.getByText("Product Line #1")).toBeInTheDocument();
    expect(screen.getByText("Product")).toBeInTheDocument();
  });

  it("should render with correct line number", () => {
    render(<InvoiceLineForm {...defaultProps} invoiceLineNumber={5} />);

    expect(screen.getByText("Product Line #5")).toBeInTheDocument();
  });

  // Edit mode tests
  it("should display invoice line ID in edit mode", () => {
    const lineWithId: InvoiceLineUpdatePayload = {
      ...mockLine,
      id: 9181,
    };

    render(<InvoiceLineForm {...defaultProps} invoiceLine={lineWithId} />);

    expect(screen.getByText(/Product Line #1 \(ID: 9181\)/)).toBeInTheDocument();
  });

  it("should not display ID for new lines", () => {
    render(<InvoiceLineForm {...defaultProps} />);

    expect(screen.queryByText(/\(ID:/)).not.toBeInTheDocument();
  });

  // Disabled state tests
  it("should disable remove button when isDisabled is true", () => {
    render(<InvoiceLineForm {...defaultProps} isDisabled={true} />);

    const removeButton = screen.getByRole("button", { name: /remove/i });
    expect(removeButton).toBeDisabled();
  });

  it("should disable remove button when isFinalized is true", () => {
    render(<InvoiceLineForm {...defaultProps} isFinalized={true} />);

    const removeButton = screen.getByRole("button", { name: /remove/i });
    expect(removeButton).toBeDisabled();
  });

  it("should disable all fields when isDisabled is true", () => {
    render(<InvoiceLineForm {...defaultProps} isDisabled={true} />);

    const autocompleteField = screen
      .getByText("Product")
      .closest('[data-testid="autocomplete-field"]');
    const integerField = screen.getByText("Quantity").closest('[data-testid="integer-field"]');
    const selectFields = screen.getAllByTestId("select-field");
    const numberFields = screen.getAllByTestId("number-field");

    expect(autocompleteField).toHaveAttribute("data-disabled", "true");
    expect(integerField).toHaveAttribute("data-disabled", "true");
    selectFields.forEach((field) => expect(field).toHaveAttribute("data-disabled", "true"));
    numberFields.forEach((field) => expect(field).toHaveAttribute("data-disabled", "true"));
  });

  it("should disable all fields when isFinalized is true", () => {
    render(<InvoiceLineForm {...defaultProps} isFinalized={true} />);

    const autocompleteField = screen
      .getByText("Product")
      .closest('[data-testid="autocomplete-field"]');
    const integerField = screen.getByText("Quantity").closest('[data-testid="integer-field"]');
    const selectFields = screen.getAllByTestId("select-field");

    expect(autocompleteField).toHaveAttribute("data-disabled", "true");
    expect(integerField).toHaveAttribute("data-disabled", "true");
    selectFields.forEach((field) => expect(field).toHaveAttribute("data-disabled", "true"));
  });

  it("should not disable price field when isFinalized is true", () => {
    render(<InvoiceLineForm {...defaultProps} isFinalized={true} />);

    const priceField = screen.getByText("Price").closest('[data-testid="number-field"]');
    expect(priceField).toHaveAttribute("data-disabled", "false");
  });

  // Combined state tests
  it("should handle both isDisabled and isFinalized correctly", () => {
    render(<InvoiceLineForm {...defaultProps} isDisabled={true} isFinalized={true} />);

    const removeButton = screen.getByRole("button", { name: /remove/i });
    expect(removeButton).toBeDisabled();

    const autocompleteField = screen
      .getByText("Product")
      .closest('[data-testid="autocomplete-field"]');
    expect(autocompleteField).toHaveAttribute("data-disabled", "true");
  });

  // Edge cases
  it("should render with minimal invoice line data", () => {
    const minimalLine: InvoiceLineCreatePayload = {
      product_id: 0,
      quantity: undefined,
      label: undefined,
      unit: undefined,
      vat_rate: undefined,
      price: undefined,
      tax: undefined,
    };

    render(<InvoiceLineForm {...defaultProps} invoiceLine={minimalLine} />);

    expect(screen.getByText("Product Line #1")).toBeInTheDocument();
  });

  it("should render with line number 0", () => {
    render(<InvoiceLineForm {...defaultProps} invoiceLineNumber={0} />);

    expect(screen.getByText("Product Line #0")).toBeInTheDocument();
  });
});
