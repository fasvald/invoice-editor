import { nanoid } from "nanoid";

import type { InternalInvoiceLine } from "../types.ts";

/**
 * Generate temp id based on nanoid
 */
export const generateTempId = (): string => `temp_${nanoid()}`;

/**
 * Convert Map to array
 */
export const mapToArray = <T>(map: Map<string, T>): T[] => Array.from(map.values());

/**
 * Validate if invoice line has all required fields
 */
export const isInvoiceLineComplete = (line: InternalInvoiceLine): boolean => {
  if ("_destroy" in line && line._destroy) {
    return true;
  }

  // We know that this is a required fields so we hardcode checking there (we could create a config with a cb + every)
  const hasProductId = typeof line.product_id === "number" && line.product_id > 0;
  const hasQuantity = typeof line.quantity === "number" && line.quantity > 0;

  return hasProductId && hasQuantity;
};

/**
 * Check if user can add a new line (last line must be complete)
 */
export const canAddNewInvoiceLine = (linesMap: Map<string, InternalInvoiceLine>): boolean => {
  const lines = mapToArray(linesMap).filter((line) => !("_destroy" in line && line._destroy));

  if (lines.length === 0) {
    return true;
  }

  return isInvoiceLineComplete(lines[lines.length - 1]);
};
