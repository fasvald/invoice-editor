import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { DeleteInvoiceButton } from "./DeleteInvoiceButton.tsx";
import { useInvoiceDelete } from "./hooks/useInvoiceDelete.ts";

vi.mock("./hooks/useInvoiceDelete.ts");

describe("DeleteInvoiceButton", () => {
  const mockDeleteInvoice = vi.fn();
  const mockOnDeleteSuccess = vi.fn();

  const defaultHookReturn = {
    deleteInvoice: mockDeleteInvoice,
    status: "idle" as const,
    error: "",
    reset: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useInvoiceDelete).mockReturnValue(defaultHookReturn);
  });

  it("should render delete button", () => {
    render(<DeleteInvoiceButton invoiceID={123} />);

    expect(screen.getByTestId("delete-invoice-button")).toBeInTheDocument();
  });

  it("should open modal when delete button is clicked", async () => {
    const user = userEvent.setup();
    render(<DeleteInvoiceButton invoiceID={123} />);

    await user.click(screen.getByTestId("delete-invoice-button"));

    expect(screen.getByTestId("delete-invoice-modal")).toBeInTheDocument();
    expect(screen.getByTestId("confirmation-message")).toBeInTheDocument();
    expect(screen.getByText(/are you sure you want to delete invoice #123/i)).toBeInTheDocument();
    expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument();
  });

  it("should close modal when cancel button is clicked", async () => {
    const user = userEvent.setup();
    render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));
    expect(screen.getByTestId("delete-invoice-modal")).toBeInTheDocument();

    // Close modal
    await user.click(screen.getByTestId("cancel-button"));

    await waitFor(() => {
      expect(screen.queryByTestId("delete-invoice-modal")).not.toBeInTheDocument();
    });
  });

  it("should call deleteInvoice when delete is confirmed", async () => {
    const user = userEvent.setup();
    render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Confirm delete
    await user.click(screen.getByTestId("confirm-delete-button"));

    expect(mockDeleteInvoice).toHaveBeenCalledWith(123);
    expect(mockDeleteInvoice).toHaveBeenCalledTimes(1);
  });

  it("should disable delete button during loading state", () => {
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "loading",
    });

    render(<DeleteInvoiceButton invoiceID={123} />);

    expect(screen.getByTestId("delete-invoice-button")).toBeDisabled();
  });

  it("should display loading spinner and message in modal during deletion", async () => {
    const user = userEvent.setup();

    // Start with idle state
    const { rerender } = render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to loading state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "loading",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} />);

    expect(screen.getByTestId("loading-state")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText(/deleting invoice #123/i)).toBeInTheDocument();
    expect(screen.getByText(/please wait, do not close this window/i)).toBeInTheDocument();
    expect(screen.getByTestId("deleting-button")).toBeInTheDocument();
  });

  it("should show success message after successful deletion", async () => {
    const user = userEvent.setup();

    const { rerender } = render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to success state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "success",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} />);

    expect(screen.getByTestId("success-alert")).toBeInTheDocument();
    expect(screen.getByText(/invoice deleted successfully/i)).toBeInTheDocument();
    expect(screen.getByText(/invoice #123 has been deleted/i)).toBeInTheDocument();
    expect(screen.getByTestId("close-button")).toBeInTheDocument();
  });

  it("should show error message when deletion fails", async () => {
    const user = userEvent.setup();
    const errorMessage = "Network error occurred";

    const { rerender } = render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to error state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "error",
      error: errorMessage,
    });
    rerender(<DeleteInvoiceButton invoiceID={123} />);

    expect(screen.getByTestId("error-alert")).toBeInTheDocument();
    expect(screen.getByText(/failed to delete invoice/i)).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
    expect(screen.getByTestId("close-button")).toBeInTheDocument();
  });

  it("should call onDeleteSuccess when modal is closed after successful deletion", async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <DeleteInvoiceButton invoiceID={123} onDeleteSuccess={mockOnDeleteSuccess} />
    );

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to success state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "success",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} onDeleteSuccess={mockOnDeleteSuccess} />);

    // Close modal
    await user.click(screen.getByTestId("close-button"));

    expect(mockOnDeleteSuccess).toHaveBeenCalledTimes(1);
  });

  it("should not call onDeleteSuccess when modal is closed without successful deletion", async () => {
    const user = userEvent.setup();

    render(<DeleteInvoiceButton invoiceID={123} onDeleteSuccess={mockOnDeleteSuccess} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Close modal without deletion
    await user.click(screen.getByTestId("cancel-button"));

    expect(mockOnDeleteSuccess).not.toHaveBeenCalled();
  });

  it("should not close modal during loading state", async () => {
    const user = userEvent.setup();

    const { rerender } = render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to loading state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "loading",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} />);

    // Modal should still be visible with loading state
    expect(screen.getByTestId("delete-invoice-modal")).toBeInTheDocument();
    expect(screen.getByTestId("loading-state")).toBeInTheDocument();
    expect(screen.queryByTestId("cancel-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("confirmation-message")).not.toBeInTheDocument();
  });

  it("should work without onDeleteSuccess callback", async () => {
    const user = userEvent.setup();

    const { rerender } = render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to success state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "success",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} />);

    // Close modal - should not throw error
    await user.click(screen.getByTestId("close-button"));

    await waitFor(() => {
      expect(screen.queryByTestId("delete-invoice-modal")).not.toBeInTheDocument();
    });
  });

  it("should allow closing modal after error state", async () => {
    const user = userEvent.setup();

    const { rerender } = render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to error state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "error",
      error: "Error occurred",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} />);

    expect(screen.getByTestId("error-alert")).toBeInTheDocument();

    // Close button should close the modal
    await user.click(screen.getByTestId("close-button"));

    await waitFor(() => {
      expect(screen.queryByTestId("delete-invoice-modal")).not.toBeInTheDocument();
    });

    // onDeleteSuccess should not be called on error
    expect(mockOnDeleteSuccess).not.toHaveBeenCalled();
  });

  it("should not call onDeleteSuccess when closing modal after error", async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <DeleteInvoiceButton invoiceID={123} onDeleteSuccess={mockOnDeleteSuccess} />
    );

    // Open modal
    await user.click(screen.getByTestId("delete-invoice-button"));

    // Update to error state
    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      status: "error",
      error: "Error occurred",
    });
    rerender(<DeleteInvoiceButton invoiceID={123} onDeleteSuccess={mockOnDeleteSuccess} />);

    // Close modal after error
    await user.click(screen.getByTestId("close-button"));

    await waitFor(() => {
      expect(mockOnDeleteSuccess).not.toHaveBeenCalled();
    });
  });

  it("should reset state when modal is opened again", async () => {
    const user = userEvent.setup();
    const mockReset = vi.fn();

    vi.mocked(useInvoiceDelete).mockReturnValue({
      ...defaultHookReturn,
      reset: mockReset,
    });

    render(<DeleteInvoiceButton invoiceID={123} />);

    // Open modal first time
    await user.click(screen.getByTestId("delete-invoice-button"));
    expect(mockReset).toHaveBeenCalledTimes(1);

    // Close modal
    await user.click(screen.getByTestId("cancel-button"));

    // Open modal again
    await user.click(screen.getByTestId("delete-invoice-button"));
    expect(mockReset).toHaveBeenCalledTimes(2);
  });
});
