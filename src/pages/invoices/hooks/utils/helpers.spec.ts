import { describe, it, expect } from "vitest";

import {
  generateTempId,
  mapToArray,
  isInvoiceLineComplete,
  canAddNewInvoiceLine,
} from "./helpers.ts";

import type { InternalInvoiceLine } from "../types.ts";

describe("Invoice Form Helpers", () => {
  describe("generateTempId", () => {
    it("should generate unique temp IDs with correct prefix", () => {
      const id1 = generateTempId();
      const id2 = generateTempId();

      expect(id1).toMatch(/^temp_/);
      expect(id2).toMatch(/^temp_/);
      expect(id1).not.toBe(id2);
    });

    it("should generate IDs with sufficient length", () => {
      const id = generateTempId();
      expect(id.length).toBeGreaterThan(10); // "temp_" + nanoid
    });
  });

  describe("mapToArray", () => {
    it("should convert Map to array preserving all properties", () => {
      const map = new Map<string, { _key: string; id: number; name: string }>();
      map.set("key1", { _key: "key1", id: 1, name: "Item 1" });
      map.set("key2", { _key: "key2", id: 2, name: "Item 2" });

      const result = mapToArray(map);

      expect(result).toEqual([
        { _key: "key1", id: 1, name: "Item 1" },
        { _key: "key2", id: 2, name: "Item 2" },
      ]);
    });

    it("should return empty array for empty Map", () => {
      const map = new Map<string, { id: number }>();
      const result = mapToArray(map);

      expect(result).toEqual([]);
    });

    it("should maintain insertion order", () => {
      const map = new Map<string, number>();
      map.set("c", 3);
      map.set("a", 1);
      map.set("b", 2);

      const result = mapToArray(map);

      expect(result).toEqual([3, 1, 2]);
    });
  });

  describe("isInvoiceLineComplete", () => {
    it("should return true for line marked for destruction", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 0,
        quantity: undefined,
        _destroy: true,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(true);
    });

    it("should return true for complete line with valid product_id and quantity", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 67,
        quantity: 5,
        label: "Test Product",
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(true);
    });

    it("should return false when product_id is 0", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 0,
        quantity: 5,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(false);
    });

    it("should return false when product_id is negative", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: -1,
        quantity: 5,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(false);
    });

    it("should return false when quantity is undefined", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 67,
        quantity: undefined,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(false);
    });

    it("should return false when quantity is 0", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 67,
        quantity: 0,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(false);
    });

    it("should return false when quantity is negative", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 67,
        quantity: -1,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(false);
    });

    it("should return false when both product_id and quantity are invalid", () => {
      const line: InternalInvoiceLine = {
        _key: "line1",
        product_id: 0,
        quantity: undefined,
      } as InternalInvoiceLine;

      expect(isInvoiceLineComplete(line)).toBe(false);
    });
  });

  describe("canAddNewInvoiceLine", () => {
    it("should return true when map is empty", () => {
      const map = new Map<string, InternalInvoiceLine>();

      expect(canAddNewInvoiceLine(map)).toBe(true);
    });

    it("should return true when last line is complete", () => {
      const map = new Map<string, InternalInvoiceLine>();
      map.set("line1", {
        _key: "line1",
        product_id: 67,
        quantity: 5,
      } as InternalInvoiceLine);

      expect(canAddNewInvoiceLine(map)).toBe(true);
    });

    it("should return false when last line is incomplete", () => {
      const map = new Map<string, InternalInvoiceLine>();
      map.set("line1", {
        _key: "line1",
        product_id: 0,
        quantity: undefined,
      } as InternalInvoiceLine);

      expect(canAddNewInvoiceLine(map)).toBe(false);
    });

    it("should ignore destroyed lines when checking last line", () => {
      const map = new Map<string, InternalInvoiceLine>();
      map.set("line1", {
        _key: "line1",
        product_id: 67,
        quantity: 5,
      } as InternalInvoiceLine);
      map.set("line2", {
        _key: "line2",
        product_id: 0,
        quantity: undefined,
        _destroy: true,
      } as InternalInvoiceLine);

      expect(canAddNewInvoiceLine(map)).toBe(true);
    });

    it("should return true when all lines are destroyed", () => {
      const map = new Map<string, InternalInvoiceLine>();
      map.set("line1", {
        _key: "line1",
        product_id: 67,
        quantity: 5,
        _destroy: true,
      } as InternalInvoiceLine);

      expect(canAddNewInvoiceLine(map)).toBe(true);
    });

    it("should check completeness of last non-destroyed line", () => {
      const map = new Map<string, InternalInvoiceLine>();
      map.set("line1", {
        _key: "line1",
        product_id: 67,
        quantity: 5,
      } as InternalInvoiceLine);
      map.set("line2", {
        _key: "line2",
        product_id: 0,
        quantity: undefined,
      } as InternalInvoiceLine);
      map.set("line3", {
        _key: "line3",
        product_id: 100,
        quantity: 10,
        _destroy: true,
      } as InternalInvoiceLine);

      expect(canAddNewInvoiceLine(map)).toBe(false);
    });

    it("should handle multiple complete lines correctly", () => {
      const map = new Map<string, InternalInvoiceLine>();
      map.set("line1", {
        _key: "line1",
        product_id: 67,
        quantity: 5,
      } as InternalInvoiceLine);
      map.set("line2", {
        _key: "line2",
        product_id: 100,
        quantity: 10,
      } as InternalInvoiceLine);

      expect(canAddNewInvoiceLine(map)).toBe(true);
    });
  });
});
