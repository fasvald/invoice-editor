import type { InvoiceLineUpdatePayload } from "@/api/index.ts";

/**
 * Calculates the tax amount from a gross price (price including VAT) and VAT rate.
 *
 * This function extracts the VAT portion from a gross price using the formula:
 * Tax = Gross Price / (1 + VAT Rate) × VAT Rate
 *
 * @param grossPrice - The total price including VAT
 * @param vatRate - The VAT rate as a percentage (e.g., 23 for 23%)
 * @returns The calculated tax amount, or 0 if VAT rate is 0
 */
export function calculateTax(grossPrice: number, vatRate: number): number {
  // Validate inputs
  if (typeof grossPrice !== "number" || typeof vatRate !== "number") {
    return 0;
  }

  if (isNaN(grossPrice) || isNaN(vatRate) || grossPrice < 0 || vatRate < 0) {
    return 0;
  }

  if (vatRate === 0) {
    return 0;
  }

  // Calculate tax using the formula: Tax = Gross Price / (1 + VAT Rate) × VAT Rate
  const vatMultiplier = 1 + vatRate / 100;
  const taxAmount = (grossPrice / vatMultiplier) * (vatRate / 100);

  return taxAmount;
}

interface TotalPriceAndTax {
  totalPrice: string;
  totalTax: string;
}

export type InvoiceLine = Record<"line", InvoiceLineUpdatePayload>;

/**
 * Calculates the total price and total tax from an array of invoice lines.
 *
 * This function iterates through all invoice lines, extracts price and tax values
 * (handling both string and number types), and returns the sum of all prices
 * and taxes formatted to 2 decimal places.
 *
 * @param invoiceLines - Array of objects containing invoice line data with price and tax information
 * @returns An object containing totalPrice and totalTax as strings formatted to 2 decimal places
 */
export function calculateTotalPriceAndTax(invoiceLines: InvoiceLine[]): TotalPriceAndTax {
  let totalPrice = 0;
  let totalTax = 0;

  invoiceLines.forEach(({ line }) => {
    // Parse price, handling both string and number types
    const price = typeof line.price === "string" ? parseFloat(line.price) : line.price || 0;

    // Parse tax, handling both string and number types
    const tax = typeof line.tax === "string" ? parseFloat(line.tax) : line.tax || 0;

    // Only add valid numbers to avoid NaN propagation
    if (!isNaN(price)) {
      totalPrice += price;
    }

    if (!isNaN(tax)) {
      totalTax += tax;
    }
  });

  return {
    totalPrice: totalPrice.toFixed(2),
    totalTax: totalTax.toFixed(2),
  };
}
