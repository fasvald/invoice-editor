import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { useApi, type Client } from "@/api/index.ts";
import * as extractErrorModule from "@/utils/extractErrorMessage.ts";

import { useInvoiceDelete } from "./useInvoiceDelete.ts";

vi.mock("@/api/index", () => ({
  useApi: vi.fn(),
}));

vi.mock("@/utils/extractErrorMessage", () => ({
  extractErrorMessage: vi.fn((error) => error.message || "Unknown error"),
}));

describe("useInvoiceDelete", () => {
  const mockDeleteInvoice = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useApi).mockReturnValue({
      deleteInvoice: mockDeleteInvoice,
    } as unknown as Client);
  });

  it("should initialize with idle status and empty error", () => {
    const { result } = renderHook(() => useInvoiceDelete());

    expect(result.current.status).toBe("idle");
    expect(result.current.error).toBe("");
  });

  it("should successfully delete invoice and call onSuccess", async () => {
    mockDeleteInvoice.mockResolvedValue({ status: 204 });
    const onSuccess = vi.fn();
    const { result } = renderHook(() => useInvoiceDelete({ onSuccess }));

    await act(async () => {
      await result.current.deleteInvoice(123);
    });

    expect(mockDeleteInvoice).toHaveBeenCalledWith({ id: 123 });
    expect(result.current.status).toBe("success");
    expect(result.current.error).toBe("");
    expect(onSuccess).toHaveBeenCalledWith(123);
  });

  it("should set loading status during deletion", async () => {
    mockDeleteInvoice.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ status: 204 }), 100))
    );

    const { result } = renderHook(() => useInvoiceDelete());

    act(() => {
      result.current.deleteInvoice(123);
    });

    expect(result.current.status).toBe("loading");

    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });
  });

  it("should handle error when status is not 204", async () => {
    mockDeleteInvoice.mockResolvedValue({ status: 500 });
    const onError = vi.fn();
    const { result } = renderHook(() => useInvoiceDelete({ onError }));

    await act(async () => {
      await result.current.deleteInvoice(123);
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("Failed to delete invoice");
    expect(onError).toHaveBeenCalledWith("Failed to delete invoice");
  });

  it("should handle 422 status with protected invoice message", async () => {
    mockDeleteInvoice.mockResolvedValue({ status: 422 });
    vi.spyOn(extractErrorModule, "extractErrorMessage").mockReturnValue(
      "This invoice is protected and forbidden to remove"
    );

    const onError = vi.fn();
    const { result } = renderHook(() => useInvoiceDelete({ onError }));

    await act(async () => {
      await result.current.deleteInvoice(123);
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("This invoice is protected and forbidden to remove");
    expect(onError).toHaveBeenCalledWith("This invoice is protected and forbidden to remove");
  });

  it("should handle API rejection and call onError", async () => {
    const errorMessage = "Network error";
    mockDeleteInvoice.mockRejectedValue(new Error(errorMessage));
    vi.spyOn(extractErrorModule, "extractErrorMessage").mockReturnValue(errorMessage);

    const onError = vi.fn();
    const { result } = renderHook(() => useInvoiceDelete({ onError }));

    await act(async () => {
      await result.current.deleteInvoice(123);
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(errorMessage);
    expect(onError).toHaveBeenCalledWith(errorMessage);
  });

  it("should reset status and error", async () => {
    mockDeleteInvoice.mockResolvedValue({ status: 500 });
    const { result } = renderHook(() => useInvoiceDelete());

    // Trigger error
    await act(async () => {
      await result.current.deleteInvoice(123);
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBeTruthy();

    // Reset
    act(() => {
      result.current.reset();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.error).toBe("");
  });

  it("should work without options callbacks", async () => {
    mockDeleteInvoice.mockResolvedValue({ status: 204 });
    const { result } = renderHook(() => useInvoiceDelete());

    await act(async () => {
      await result.current.deleteInvoice(123);
    });

    // Should not throw error when callbacks are undefined
    expect(result.current.status).toBe("success");
  });

  it("should clear error when starting new deletion", async () => {
    mockDeleteInvoice
      .mockResolvedValueOnce({ status: 500 }) // First call fails
      .mockResolvedValueOnce({ status: 204 }); // Second call succeeds

    const { result } = renderHook(() => useInvoiceDelete());

    // First deletion - fails
    await act(async () => {
      await result.current.deleteInvoice(123);
    });
    expect(result.current.error).toBeTruthy();

    // Second deletion - succeeds and clears error
    await act(async () => {
      await result.current.deleteInvoice(456);
    });
    expect(result.current.error).toBe("");
    expect(result.current.status).toBe("success");
  });
});
