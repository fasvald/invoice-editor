import type { InvoiceLineCreatePayload, InvoiceLineUpdatePayload, Product } from "@/api/index.ts";

/**
 * Internal representation of invoice line with UI-specific fields.
 * - _key: Unique id for React list rendering
 * - product: Optional product object from API for pre-populating autocomplete
 */
export type InternalInvoiceLine<T = InvoiceLineCreatePayload | InvoiceLineUpdatePayload> = T & {
  _key: string;
  product?: Product;
};
