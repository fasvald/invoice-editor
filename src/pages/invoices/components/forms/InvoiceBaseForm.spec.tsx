import type { JSX } from "react";

import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { Customer } from "@/api";

import { InvoiceBaseForm, type InvoiceBaseFormProps } from "./InvoiceBaseForm.tsx";

// Mock the control components
vi.mock("./controls/index.ts", () => ({
  AutocompleteField: ({ label, disabled }: { label: string; disabled?: boolean }): JSX.Element => (
    <div data-testid="autocomplete-field" data-disabled={disabled}>
      {label}
    </div>
  ),
  DateField: ({ label, disabled }: { label: string; disabled?: boolean }): JSX.Element => (
    <div data-testid="date-field" data-disabled={disabled}>
      {label}
    </div>
  ),
  CheckboxField: ({
    label,
    disabled,
    checked,
  }: {
    label: string;
    disabled?: boolean;
    checked?: boolean;
  }): JSX.Element => (
    <div data-testid="checkbox-field" data-disabled={disabled} data-checked={checked}>
      {label}
    </div>
  ),
}));

// Mock CustomerAutocomplete component
vi.mock("@/components/index.ts", () => ({
  CustomerAutocomplete: (): JSX.Element => <div>CustomerAutocomplete</div>,
}));

describe("InvoiceBaseForm", () => {
  const mockCustomer: Customer = {
    id: 6773,
    first_name: "Jean",
    last_name: "Dupont",
  } as Customer;

  const mockCallbacks = {
    onCustomerChange: vi.fn(),
    onDateChange: vi.fn(),
    onDeadlineChange: vi.fn(),
    onFinalizedChange: vi.fn(),
    onPaidChange: vi.fn(),
  };

  const defaultProps: InvoiceBaseFormProps = {
    customer: mockCustomer,
    date: "2025-01-15",
    deadline: "2025-02-15",
    isFinalized: false,
    isPaid: false,
    isDisabled: false,
    ...mockCallbacks,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Rendering tests
  describe("Rendering", () => {
    it("should render all form fields with correct labels", () => {
      render(<InvoiceBaseForm {...defaultProps} />);

      expect(screen.getByText("Invoice Information")).toBeInTheDocument();
      expect(screen.getByText("Customer")).toBeInTheDocument();
      expect(screen.getByText("Date")).toBeInTheDocument();
      expect(screen.getByText("Deadline")).toBeInTheDocument();
      expect(screen.getByText("Finalized")).toBeInTheDocument();
      expect(screen.getByText("Paid")).toBeInTheDocument();
    });

    it("should render with null customer", () => {
      render(<InvoiceBaseForm {...defaultProps} customer={null} />);

      expect(screen.getByText("Invoice Information")).toBeInTheDocument();
      expect(screen.getByText("Customer")).toBeInTheDocument();
    });

    it("should render with undefined date values", () => {
      render(<InvoiceBaseForm {...defaultProps} date={undefined} deadline={undefined} />);

      expect(screen.getByText("Date")).toBeInTheDocument();
      expect(screen.getByText("Deadline")).toBeInTheDocument();
    });

    it("should render with null date", () => {
      render(<InvoiceBaseForm {...defaultProps} date={null} />);
      expect(screen.getByText("Date")).toBeInTheDocument();
    });

    it("should render with null deadline", () => {
      render(<InvoiceBaseForm {...defaultProps} deadline={null} />);
      expect(screen.getByText("Deadline")).toBeInTheDocument();
    });

    it("should render with all optional props omitted", () => {
      const minimalProps: InvoiceBaseFormProps = {
        customer: null,
        date: undefined,
        deadline: undefined,
        isFinalized: undefined,
        isPaid: undefined,
        ...mockCallbacks,
      };

      render(<InvoiceBaseForm {...minimalProps} />);
      expect(screen.getByText("Invoice Information")).toBeInTheDocument();
    });
  });

  // Disabled state tests
  describe("Disabled States", () => {
    it("should disable all fields when isDisabled is true", () => {
      render(<InvoiceBaseForm {...defaultProps} isDisabled={true} />);

      const fields = screen.getAllByTestId(/field/);
      fields.forEach((field) => {
        expect(field).toHaveAttribute("data-disabled", "true");
      });
    });

    it("should disable customer and deadline when isFinalized is true", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={true} />);

      const autocompleteField = screen
        .getByText("Customer")
        .closest('[data-testid="autocomplete-field"]');
      const deadlineField = screen.getByText("Deadline").closest('[data-testid="date-field"]');

      expect(autocompleteField).toHaveAttribute("data-disabled", "true");
      expect(deadlineField).toHaveAttribute("data-disabled", "true");
    });

    it("should disable paid checkbox when isFinalized is true", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={true} />);

      const paidCheckbox = screen.getByText("Paid").closest('[data-testid="checkbox-field"]');
      expect(paidCheckbox).toHaveAttribute("data-disabled", "true");
    });

    it("should not disable date field when isFinalized is true", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={true} />);

      const dateField = screen.getByText("Date").closest('[data-testid="date-field"]');
      expect(dateField).toHaveAttribute("data-disabled", "false");
    });

    it("should handle both isDisabled and isFinalized correctly", () => {
      render(<InvoiceBaseForm {...defaultProps} isDisabled={true} isFinalized={true} />);

      const fields = screen.getAllByTestId(/field/);
      fields.forEach((field) => {
        expect(field).toHaveAttribute("data-disabled", "true");
      });
    });

    it("should render correctly with all flags set to true", () => {
      render(
        <InvoiceBaseForm {...defaultProps} isDisabled={true} isFinalized={true} isPaid={true} />
      );

      expect(screen.getByText("Invoice Information")).toBeInTheDocument();
      expect(screen.getByText("Customer")).toBeInTheDocument();
    });
  });

  // Checkbox state tests
  describe("Checkbox States", () => {
    it("should show finalized checkbox as checked when isFinalized is true", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={true} />);

      const finalizedCheckbox = screen
        .getByText("Finalized")
        .closest('[data-testid="checkbox-field"]');
      expect(finalizedCheckbox).toHaveAttribute("data-checked", "true");
    });

    it("should show paid checkbox as checked when isPaid is true", () => {
      render(<InvoiceBaseForm {...defaultProps} isPaid={true} />);

      const paidCheckbox = screen.getByText("Paid").closest('[data-testid="checkbox-field"]');
      expect(paidCheckbox).toHaveAttribute("data-checked", "true");
    });

    it("should default checkboxes to false when undefined", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={undefined} isPaid={undefined} />);

      const finalizedCheckbox = screen
        .getByText("Finalized")
        .closest('[data-testid="checkbox-field"]');
      const paidCheckbox = screen.getByText("Paid").closest('[data-testid="checkbox-field"]');

      expect(finalizedCheckbox).toHaveAttribute("data-checked", "false");
      expect(paidCheckbox).toHaveAttribute("data-checked", "false");
    });
  });

  // isEditable prop tests - Core business logic
  describe("isEditable Behavior", () => {
    it("should disable finalized checkbox when invoice is finalized and cannot be edited (isEditable=false)", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={true} isEditable={false} />);

      const finalizedCheckbox = screen
        .getByText("Finalized")
        .closest('[data-testid="checkbox-field"]');

      // Critical: Should be disabled because invoice is finalized and API doesn't allow unfinalizing
      expect(finalizedCheckbox).toHaveAttribute("data-disabled", "true");
      expect(finalizedCheckbox).toHaveAttribute("data-checked", "true");

      // Should show warning alert
      expect(
        screen.getByText(/This invoice is finalized and cannot be modified/i)
      ).toBeInTheDocument();
    });

    it("should allow unchecking finalized checkbox when invoice is finalized but editable (isEditable=true)", () => {
      render(<InvoiceBaseForm {...defaultProps} isFinalized={true} isEditable={true} />);

      const finalizedCheckbox = screen
        .getByText("Finalized")
        .closest('[data-testid="checkbox-field"]');

      // Critical: Should NOT be disabled - user can unfinalize if they have permission
      expect(finalizedCheckbox).toHaveAttribute("data-disabled", "false");
      expect(finalizedCheckbox).toHaveAttribute("data-checked", "true");

      // Should NOT show warning alert
      expect(
        screen.queryByText(/This invoice is finalized and cannot be modified/i)
      ).not.toBeInTheDocument();
    });
  });
});
