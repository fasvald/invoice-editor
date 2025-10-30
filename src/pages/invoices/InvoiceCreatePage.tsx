import React, { useMemo, useState, type JSX } from "react";

import { Form, Button, Alert, Spinner, Card } from "react-bootstrap";

import { useApi, type Customer } from "@/api/index.ts";
import { extractErrorMessage } from "@/utils/extractErrorMessage.ts";
import { calculateTotalPriceAndTax } from "@/utils/finance.ts";

import { InvoiceBaseForm } from "./components/forms/InvoiceBaseForm.tsx";
import { InvoiceLineForm } from "./components/forms/InvoiceLineForm.tsx";
import { useInvoiceFormCreate } from "./hooks/useInvoiceFormCreate.ts";

type Status = "idle" | "loading" | "success" | "error";

export function InvoiceCreatePage(): JSX.Element {
  const api = useApi();

  const {
    invoice,
    invoiceLines,
    updateInvoiceBase,
    addInvoiceLine,
    updateInvoiceLine,
    removeInvoiceLine,
    resetForm,
    canAddNewLine,
  } = useInvoiceFormCreate();

  const [customer, setCustomer] = useState<Customer | null>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");

  const invoiceLinesEntries = useMemo(
    () => Array.from(invoiceLines.entries()).map(([key, line]) => ({ key, line })),
    [invoiceLines]
  );

  const totalPriceAndTax = useMemo(
    () => calculateTotalPriceAndTax(invoiceLinesEntries),
    [invoiceLinesEntries]
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    event.stopPropagation();

    try {
      setStatus("loading");
      setError("");

      /* NOTE: If you create an invoice with only customer id, 0 tax & price, but with at least 1 product id & quantity => it generate the tax & price */
      const res = await api.postInvoices({}, { invoice });

      if (res?.status === 200) {
        setStatus("success");
        resetForm();
        setCustomer(null);
      } else {
        throw new Error("Failed to create invoice. Please try again.");
      }
    } catch (err) {
      const errorMsg = extractErrorMessage(err);

      setStatus("error");
      setError(errorMsg);
    }
  };

  const handleCancel = (): void => {
    resetForm();
    setCustomer(null);
    setStatus("idle");
    setError("");
  };

  return (
    <>
      <h1 className="mb-4">Create New Invoice</h1>
      <Form className="mb-4" onSubmit={handleSubmit}>
        <InvoiceBaseForm
          customer={customer}
          date={invoice.date}
          deadline={invoice.deadline}
          isFinalized={invoice.finalized}
          isPaid={invoice.paid}
          isDisabled={status === "loading"}
          onCustomerChange={(customer) => {
            setCustomer(customer);
            updateInvoiceBase("customer_id", customer?.id || 0);
          }}
          onDateChange={(value) => updateInvoiceBase("date", value)}
          onDeadlineChange={(value) => updateInvoiceBase("deadline", value)}
          onFinalizedChange={(checked) => updateInvoiceBase("finalized", checked)}
          onPaidChange={(checked) => updateInvoiceBase("paid", checked)}
        />
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3>Invoice Lines</h3>
            <Button
              variant="success"
              disabled={!canAddNewLine() || status === "loading" || invoice?.finalized}
              onClick={addInvoiceLine}
            >
              + Add Product Line
            </Button>
          </div>
          {!invoiceLinesEntries?.length && (
            <Card className="text-center">
              <Card.Body className="py-5">
                <p className="mb-0 text-muted">
                  No product lines added yet. Click "Add Product Line" to start.
                </p>
              </Card.Body>
            </Card>
          )}
          {invoiceLinesEntries?.map(({ key, line }, index) => (
            <InvoiceLineForm
              key={key}
              itemKey={key}
              invoiceLine={line}
              invoiceLineNumber={index + 1}
              isDisabled={status === "loading"}
              isFinalized={invoice?.finalized}
              onFieldUpdate={updateInvoiceLine}
              onInvoiceLineRemove={removeInvoiceLine}
            />
          ))}
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex gap-4">
            <strong>Total Price: ${totalPriceAndTax.totalPrice}</strong>
            <strong>Total Tax: ${totalPriceAndTax.totalTax}</strong>
          </div>
          <div className="d-flex gap-3">
            <Button variant="secondary" disabled={status === "loading"} onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              style={{ minWidth: "150px" }}
              variant="primary"
              type="submit"
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Creating...
                </>
              ) : (
                "Create Invoice"
              )}
            </Button>
          </div>
        </div>
      </Form>
      {status === "success" && (
        <Alert variant="success" dismissible onClose={() => setStatus("idle")}>
          <Alert.Heading>Success!</Alert.Heading>
          <p>Invoice created successfully!</p>
        </Alert>
      )}
      {status === "error" && (
        <Alert variant="danger" dismissible onClose={() => setStatus("idle")}>
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
    </>
  );
}
