import { useCallback, useState } from "react";

import { useApi } from "@/api/index.ts";
import { extractErrorMessage } from "@/utils/extractErrorMessage.ts";

type Status = "idle" | "loading" | "success" | "error";

interface UseInvoiceDeleteOptions {
  onSuccess?: (invoiceID: number) => void;
  onError?: (error: string) => void;
}

export interface UseInvoiceDelete {
  error: string;
  status: Status;
  deleteInvoice: (invoiceID: number) => Promise<void>;
  reset: () => void;
}

export function useInvoiceDelete(options?: UseInvoiceDeleteOptions): UseInvoiceDelete {
  const api = useApi();

  const { onSuccess, onError } = options || {};

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const deleteInvoice = useCallback(
    async (invoiceID: number) => {
      try {
        setStatus("loading");
        setError("");

        const res = await api.deleteInvoice({ id: invoiceID });

        if (res?.status !== 204) {
          throw new Error("Failed to delete invoice");
        }

        setStatus("success");

        onSuccess?.(invoiceID);
      } catch (err) {
        // NOTE: 422 status for error - This invoice is protected and forbidden to remove
        const errorMsg = extractErrorMessage(err);

        setStatus("error");
        setError(errorMsg);

        onError?.(errorMsg);
      }
    },
    [api, onError, onSuccess]
  );

  const reset = (): void => {
    setStatus("idle");
    setError("");
  };

  return {
    error,
    status,
    deleteInvoice,
    reset,
  };
}
