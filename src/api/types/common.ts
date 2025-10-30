/**
 * Types Architecture Note:
 *
 * For production apps, I'd organize types feature-first:
 * - features/invoices/types.ts (invoice-specific types)
 * - features/customers/types.ts (customer-specific types)
 * - types/common.ts (shared utilities only)
 *
 * Keeping centralized here for demo simplicity.
 */

import type { Components, OperationMethods } from "../gen/client";

export type Awaited<T> = T extends PromiseLike<infer U> ? Awaited<U> : T;

export type Invoice = Awaited<ReturnType<OperationMethods["getInvoices"]>>["data"]["invoices"][0];

export type Product = Awaited<
  ReturnType<OperationMethods["getSearchProducts"]>
>["data"]["products"][0];

export type Customer = Awaited<
  ReturnType<OperationMethods["getSearchCustomers"]>
>["data"]["customers"][0];

export type InvoiceCreatePayload = Components.Schemas.InvoiceCreatePayload;

export type InvoiceLineCreatePayload = Components.Schemas.InvoiceLineCreatePayload;

export type InvoiceUpdatePayload = Components.Schemas.InvoiceUpdatePayload;

export type InvoiceLineUpdatePayload = Components.Schemas.InvoiceLineUpdatePayload;

export type InvoiceLine = Components.Schemas.InvoiceLine;

export type Unit = Components.Schemas.Unit;

export type VatRate = Components.Schemas.VatRate;
