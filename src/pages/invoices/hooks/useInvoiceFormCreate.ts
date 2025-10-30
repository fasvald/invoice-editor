/* eslint-disable @typescript-eslint/explicit-function-return-type */

import { useState, useMemo, useCallback } from "react";

import { produce } from "immer";

import type { InvoiceLineCreatePayload, InvoiceCreatePayload } from "@/api";

import { mapToArray, generateTempId, canAddNewInvoiceLine } from "./utils/helpers.ts";

import type { InternalInvoiceLine } from "./types";

type InitialInvoiceBaseCreate = Omit<InvoiceCreatePayload, "invoice_lines_attributes">;

const initialInvoiceBaseCreate: InitialInvoiceBaseCreate = {
  customer_id: 0,
  finalized: false,
  paid: false,
  date: undefined,
  deadline: undefined,
};

const initialInvoiceLineCreate: InvoiceLineCreatePayload = {
  product_id: 0,
  quantity: undefined,
  label: undefined,
  unit: undefined,
  vat_rate: undefined,
  price: undefined,
  tax: undefined,
};

export function useInvoiceFormCreate() {
  const [invoiceLines, setInvoiceLines] = useState<
    Map<string, InternalInvoiceLine<InvoiceLineCreatePayload>>
  >(() => new Map());

  const [invoiceBase, setInvoiceBase] = useState<InitialInvoiceBaseCreate>(initialInvoiceBaseCreate);

  const invoice = useMemo(
    () => ({
      ...invoiceBase,
      invoice_lines_attributes: mapToArray(invoiceLines),
    }),
    [invoiceBase, invoiceLines]
  );

  const updateInvoiceBase = useCallback(
    <K extends keyof typeof invoiceBase>(field: K, value: (typeof invoiceBase)[K]) => {
      setInvoiceBase((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const addInvoiceLine = useCallback(() => {
    const _key = generateTempId();

    setInvoiceLines((prev) =>
      produce(prev, (draft) => {
        draft.set(_key, { ...initialInvoiceLineCreate, _key });
      })
    );
  }, []);

  const updateInvoiceLine = useCallback(
    <K extends keyof InvoiceLineCreatePayload>(
      key: string,
      field: K,
      value: InvoiceLineCreatePayload[K]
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

  const removeInvoiceLine = useCallback((key: string) => {
    setInvoiceLines((prev) =>
      produce(prev, (draft) => {
        draft.delete(key);
      })
    );
  }, []);

  const resetForm = useCallback(() => {
    setInvoiceBase(initialInvoiceBaseCreate);
    setInvoiceLines(new Map());
  }, []);

  const canAddNewLine = useCallback(() => canAddNewInvoiceLine(invoiceLines), [invoiceLines]);

  return {
    invoice,
    invoiceLines,
    updateInvoiceBase,
    addInvoiceLine,
    updateInvoiceLine,
    removeInvoiceLine,
    resetForm,
    canAddNewLine,
  };
}
