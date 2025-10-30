import { render, screen } from "@testing-library/react";
import OpenAPIClientAxios from "openapi-client-axios";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { ApiProvider } from "./ApiProvider.tsx";

vi.mock("openapi-client-axios");

describe("API Provider", () => {
  const mockClient = {
    getInvoices: vi.fn(),
    createInvoice: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(OpenAPIClientAxios).mockImplementation(
      () =>
        ({
          initSync: vi.fn().mockReturnValue(mockClient),
        }) as unknown as OpenAPIClientAxios
    );
  });

  describe("ApiProvider", () => {
    it("should render children", () => {
      render(
        <ApiProvider url="https://api.example.com" token="test-token">
          <div>Test Child</div>
        </ApiProvider>
      );

      expect(screen.getByText("Test Child")).toBeInTheDocument();
    });

    it("should initialize OpenAPI client with correct config", () => {
      render(
        <ApiProvider url="https://api.example.com" token="test-token-123">
          <div>Test</div>
        </ApiProvider>
      );

      expect(OpenAPIClientAxios).toHaveBeenCalledWith(
        expect.objectContaining({
          withServer: { url: "https://api.example.com" },
          axiosConfigDefaults: {
            headers: {
              "X-SESSION": "test-token-123",
            },
          },
        })
      );
    });
  });
});
