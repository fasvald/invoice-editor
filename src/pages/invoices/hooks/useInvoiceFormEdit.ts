/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { useState, useCallback, useMemo } from "react";

import { produce } from "immer";

import type {
  Customer,
  Invoice,
  InvoiceUpdatePayload,
  InvoiceLineUpdatePayload,
  InvoiceLine,
} from "@/api/index.ts";

import { canAddNewInvoiceLine, generateTempId, mapToArray } from "./utils/helpers.ts";

import type { InternalInvoiceLine } from "./types.ts";

type InitialInvoiceBaseUpdate = Omit<InvoiceUpdatePayload, "invoice_lines_attributes">;

const initialInvoiceLineUpdate: InvoiceLineUpdatePayload = {
  product_id: 0,
  quantity: undefined,
  label: undefined,
  unit: undefined,
  vat_rate: undefined,
  price: undefined,
  tax: undefined,
};

// Convert API invoice line to internal format with _key
const toInvoiceLineWithKey = (line: InvoiceLine): InternalInvoiceLine<InvoiceLineUpdatePayload> => ({
  _key: `existing_${line.id}`,
  id: line.id,
  product_id: line.product_id,
  quantity: line.quantity,
  label: line.label,
  unit: line.unit,
  vat_rate: line.vat_rate,
  price: line.price,
  tax: line.tax,
  product: line.product,
});

export function useInvoiceFormEdit(initialInvoice: Invoice, initialCustomer: Customer | null) {
  // Store original state for reset functionality
  const [invoicePristine] = useState(() => {
    const invoiceLinesMap = new Map<string, InternalInvoiceLine<InvoiceLineUpdatePayload>>();

    initialInvoice.invoice_lines.forEach((line) => {
      const invoiceLineWithKey = toInvoiceLineWithKey(line);
      invoiceLinesMap.set(invoiceLineWithKey._key, invoiceLineWithKey);
    });

    return {
      base: {
        id: initialInvoice.id,
        customer_id: initialInvoice.customer_id || undefined,
        finalized: initialInvoice.finalized,
        paid: initialInvoice.paid,
        date: initialInvoice.date || undefined,
        deadline: initialInvoice.deadline || undefined,
      },
      linesMap: invoiceLinesMap,
      customer: initialCustomer,
    };
  });

  const [invoiceBase, setInvoiceBase] = useState<InitialInvoiceBaseUpdate>(invoicePristine.base);
  const [invoiceLines, setInvoiceLines] = useState(invoicePristine.linesMap);

  const invoice = useMemo(
    () => ({
      ...invoiceBase,
      invoice_lines_attributes: mapToArray(invoiceLines),
    }),
    [invoiceBase, invoiceLines]
  );

  const updateInvoice = useCallback(
    <K extends keyof typeof invoiceBase>(field: K, value: (typeof invoiceBase)[K]) => {
      setInvoiceBase((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const addInvoiceLine = useCallback(() => {
    const _key = generateTempId();

    setInvoiceLines((prev) =>
      produce(prev, (draft) => {
        draft.set(_key, { ...initialInvoiceLineUpdate, _key });
      })
    );
  }, []);

  const updateInvoiceLine = useCallback(
    <K extends keyof InvoiceLineUpdatePayload>(
      key: string,
      field: K,
      value: InvoiceLineUpdatePayload[K]
    ) => {
      setInvoiceLines((prev) =>
        produce(prev, (draft) => {
          const line = draft.get(key);

          if (line && line[field] !== value) {
            Object.assign(line, { [field]: value });
          }
        })
      );
    },
    []
  );

  // Existing lines: mark for deletion (_destroy), new lines: remove from map
  const removeInvoiceLine = useCallback((key: string) => {
    setInvoiceLines((prev) =>
      produce(prev, (draft) => {
        const line = draft.get(key);

        if (!line) {
          return;
        }

        if (line.id) {
          line._destroy = true;
        } else {
          draft.delete(key);
        }
      })
    );
  }, []);

  const resetForm = useCallback(() => {
    setInvoiceBase(invoicePristine.base);
    setInvoiceLines(new Map(invoicePristine.linesMap));
  }, [invoicePristine]);

  const canAddNewLine = useCallback(() => canAddNewInvoiceLine(invoiceLines), [invoiceLines]);

  return {
    invoice,
    invoiceLines,
    updateInvoice,
    addInvoiceLine,
    updateInvoiceLine,
    removeInvoiceLine,
    resetForm,
    canAddNewLine,
  };
}
