import { describe, it, expect } from "vitest";

import type { InvoiceLineUpdatePayload, VatRate } from "@/api/index.ts";

import { calculateTax, calculateTotalPriceAndTax, type InvoiceLine } from "./finance.ts";

describe("Finance Helper", () => {
  describe("calculateTax", () => {
    it("should calculate tax correctly for 0% VAT", () => {
      const result = calculateTax(100, 0);
      expect(result).toBe(0);
    });

    it("should calculate tax correctly for 5.5% VAT", () => {
      const result = calculateTax(105.5, 5.5);
      expect(result).toBeCloseTo(5.5, 2);
    });

    it("should calculate tax correctly for 10% VAT", () => {
      const result = calculateTax(110, 10);
      expect(result).toBeCloseTo(10, 2);
    });

    it("should calculate tax correctly for 20% VAT", () => {
      const result = calculateTax(120, 20);
      expect(result).toBeCloseTo(20, 2);
    });

    it("should handle decimal gross prices with 20% VAT", () => {
      const result = calculateTax(123.45, 20);
      expect(result).toBeCloseTo(20.58, 2);
    });

    it("should handle all VAT rates correctly", () => {
      const vatRates: VatRate[] = ["0", "5.5", "10", "20"];
      const basePrice = 100;

      vatRates.forEach((rate) => {
        const rateNum = parseFloat(rate);
        const grossPrice = basePrice * (1 + rateNum / 100);
        const tax = calculateTax(grossPrice, rateNum);

        expect(tax).toBeCloseTo(basePrice * (rateNum / 100), 1);
      });
    });

    it("should return 0 for negative gross price", () => {
      expect(calculateTax(-100, 20)).toBe(0);
    });

    it("should return 0 for negative VAT rate", () => {
      expect(calculateTax(100, -10)).toBe(0);
    });

    it("should return 0 for NaN inputs", () => {
      expect(calculateTax(NaN, 20)).toBe(0);
      expect(calculateTax(100, NaN)).toBe(0);
    });

    it("should handle very large prices", () => {
      const result = calculateTax(1000000, 20);
      expect(result).toBeCloseTo(166666.67, 2);
    });
  });

  describe("calculateTotalPriceAndTax", () => {
    it("should calculate totals for single invoice line", () => {
      const invoiceLines = [
        {
          line: {
            price: 100,
            tax: 20,
          } as InvoiceLineUpdatePayload,
        },
      ];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("100.00");
      expect(result.totalTax).toBe("20.00");
    });

    it("should calculate totals for multiple invoice lines with different VAT rates", () => {
      const invoiceLines = [
        { line: { price: 100, tax: 20 } }, // 20% VAT
        { line: { price: 110, tax: 10 } }, // 10% VAT
        { line: { price: 105.5, tax: 5.5 } }, // 5.5% VAT
        { line: { price: 50, tax: 0 } }, // 0% VAT
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("365.50");
      expect(result.totalTax).toBe("35.50");
    });

    it("should work with calculated taxes from calculateTax function", () => {
      const grossPrice1 = 120;
      const grossPrice2 = 110;
      const vatRate1: VatRate = "20";
      const vatRate2: VatRate = "10";

      const tax1 = calculateTax(grossPrice1, parseFloat(vatRate1));
      const tax2 = calculateTax(grossPrice2, parseFloat(vatRate2));

      const invoiceLines = [
        { line: { price: grossPrice1, tax: tax1 } },
        { line: { price: grossPrice2, tax: tax2 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("230.00");
      expect(parseFloat(result.totalTax)).toBeCloseTo(30, 1);
    });

    it("should handle all VAT rates in invoice lines", () => {
      const vatRates: VatRate[] = ["0", "5.5", "10", "20"];
      const basePrice = 100;

      const invoiceLines = vatRates.map((rate) => {
        const grossPrice = basePrice * (1 + parseFloat(rate) / 100);
        const tax = calculateTax(grossPrice, parseFloat(rate));
        return {
          line: { price: grossPrice, tax } as InvoiceLineUpdatePayload,
        };
      });

      const result = calculateTotalPriceAndTax(invoiceLines);

      expect(parseFloat(result.totalPrice)).toBeCloseTo(435.5, 1);
      expect(parseFloat(result.totalTax)).toBeCloseTo(35.5, 1);
    });

    it("should handle string prices and taxes", () => {
      const invoiceLines = [
        { line: { price: "100.50", tax: "20.10" } },
        { line: { price: "200.25", tax: "40.05" } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("300.75");
      expect(result.totalTax).toBe("60.15");
    });

    it("should handle mixed string and number types", () => {
      const invoiceLines = [
        { line: { price: 100, tax: "20" } },
        { line: { price: "110", tax: 10 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("210.00");
      expect(result.totalTax).toBe("30.00");
    });

    it("should return zeros for empty array", () => {
      const result = calculateTotalPriceAndTax([]);
      expect(result.totalPrice).toBe("0.00");
      expect(result.totalTax).toBe("0.00");
    });

    it("should handle zero values", () => {
      const invoiceLines = [
        { line: { price: 0, tax: 0 } },
        { line: { price: 100, tax: 20 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("100.00");
      expect(result.totalTax).toBe("20.00");
    });

    it("should handle undefined and null values", () => {
      const invoiceLines = [
        { line: { price: undefined, tax: undefined } },
        { line: { price: null, tax: null } },
        { line: { price: 100, tax: 20 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("100.00");
      expect(result.totalTax).toBe("20.00");
    });

    it("should skip invalid string values", () => {
      const invoiceLines = [
        { line: { price: "invalid", tax: "not-a-number" } },
        { line: { price: "abc", tax: "xyz" } },
        { line: { price: 100, tax: 20 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("100.00");
      expect(result.totalTax).toBe("20.00");
    });

    it("should handle decimal values and round correctly", () => {
      const invoiceLines = [
        { line: { price: 99.999, tax: 19.998 } },
        { line: { price: 50.001, tax: 10.001 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("150.00");
      expect(result.totalTax).toBe("30.00");
    });

    it("should always return exactly 2 decimal places", () => {
      const invoiceLines = [{ line: { price: 100, tax: 20 } }];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toMatch(/^\d+\.\d{2}$/);
      expect(result.totalTax).toMatch(/^\d+\.\d{2}$/);
    });

    it("should handle large numbers correctly", () => {
      const invoiceLines = [
        { line: { price: 1000000, tax: 200000 } },
        { line: { price: 2000000, tax: 400000 } },
      ] as InvoiceLine[];

      const result = calculateTotalPriceAndTax(invoiceLines);
      expect(result.totalPrice).toBe("3000000.00");
      expect(result.totalTax).toBe("600000.00");
    });
  });
});
