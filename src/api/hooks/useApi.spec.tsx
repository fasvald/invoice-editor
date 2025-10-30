import type { JSX } from "react";

import { render, renderHook, screen } from "@testing-library/react";
import OpenAPIClientAxios from "openapi-client-axios";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { ApiProvider } from "../ApiProvider.tsx";
import { useApi } from "./useApi.ts";

vi.mock("openapi-client-axios");

describe("useApi", () => {
  const mockClient = {
    getInvoices: vi.fn(),
    createInvoice: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(OpenAPIClientAxios).mockImplementation(
      () => ({ initSync: vi.fn().mockReturnValue(mockClient) }) as unknown as OpenAPIClientAxios
    );
  });

  it("should throw error when used outside ApiProvider", () => {
    expect(() => {
      renderHook(() => useApi());
    }).toThrow("A client API must be defined");
  });

  it("should return client when used inside ApiProvider", () => {
    const { result } = renderHook(() => useApi(), {
      wrapper: ({ children }) => (
        <ApiProvider url="https://api.example.com" token="test-token">
          {children}
        </ApiProvider>
      ),
    });

    expect(result.current).toBe(mockClient);
  });

  it("should provide working client to multiple consumers", () => {
    function TestComponent(): JSX.Element {
      const client = !!useApi();
      return <div>{client ? "Has Client" : "No Client"}</div>;
    }

    render(
      <ApiProvider url="https://api.example.com" token="test-token">
        <TestComponent />
      </ApiProvider>
    );

    expect(screen.getByText("Has Client")).toBeInTheDocument();
  });
});
