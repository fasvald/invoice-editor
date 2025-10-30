import { AxiosError, type AxiosRequestConfig } from "axios";
import { describe, it, expect } from "vitest";

import { extractErrorMessage } from "./extractErrorMessage.ts";

describe("Error Handler", () => {
  describe("extractErrorMessage", () => {
    it("should extract message from AxiosError response data", () => {
      const error = new AxiosError("Request failed");
      error.response = {
        data: { message: "Custom API error" },
        status: 400,
        statusText: "Bad Request",
        headers: {},
        config: {} as AxiosRequestConfig,
      };

      expect(extractErrorMessage(error)).toBe("Custom API error");
    });

    it("should fall back to error field if message is missing", () => {
      const error = new AxiosError("Request failed");
      error.response = {
        data: { error: "Validation failed" },
        status: 422,
        statusText: "Unprocessable Entity",
        headers: {},
        config: {} as AxiosRequestConfig,
      };

      expect(extractErrorMessage(error)).toBe("Validation failed");
    });

    it("should use AxiosError message when response has no data", () => {
      const error = new AxiosError("Network timeout");

      expect(extractErrorMessage(error)).toBe("Network timeout");
    });

    it("should extract message from regular Error", () => {
      const error = new Error("Something went wrong");

      expect(extractErrorMessage(error)).toBe("Something went wrong");
    });

    it("should return default message for unknown error types", () => {
      expect(extractErrorMessage("string error")).toBe("An unexpected error occurred");
      expect(extractErrorMessage(null)).toBe("An unexpected error occurred");
      expect(extractErrorMessage(undefined)).toBe("An unexpected error occurred");
      expect(extractErrorMessage({ foo: "bar" })).toBe("An unexpected error occurred");
    });
  });
});
