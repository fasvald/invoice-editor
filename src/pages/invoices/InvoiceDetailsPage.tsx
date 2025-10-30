import { useState, useEffect, useMemo, type JSX } from "react";

import { Alert, Spinner, Form, Button, Card } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";

import { useApi } from "@/api/index.ts";
import type { Invoice, Customer } from "@/api/index.ts";
import { extractErrorMessage } from "@/utils/extractErrorMessage.ts";
import { calculateTotalPriceAndTax } from "@/utils/finance.ts";

import { DeleteInvoiceButton } from "./components/deleteInvoiceButton/DeleteInvoiceButton.tsx";
import { InvoiceBaseForm } from "./components/forms/InvoiceBaseForm.tsx";
import { InvoiceLineForm } from "./components/forms/InvoiceLineForm.tsx";
import { useInvoiceFormEdit } from "./hooks/useInvoiceFormEdit.ts";

type FetchStatus = "loading" | "success" | "error";

export function InvoiceDetailsPage(): JSX.Element | null {
  const api = useApi();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [invoice, setInvoice] = useState<Invoice | null>(null);

  const [status, setStatus] = useState<FetchStatus>("loading");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchInvoice = async (): Promise<void> => {
      if (!id) {
        setStatus("error");
        setError("Invoice ID is required");

        return;
      }

      try {
        setStatus("loading");
        setError("");

        const res = await api.getInvoice({ id: parseInt(id, 10) });

        if (res?.status === 200 && res.data) {
          setInvoice(res.data);
          setStatus("success");
        } else {
          throw new Error("Failed to fetch invoice");
        }
      } catch (err) {
        const errorMsg = extractErrorMessage(err);

        setStatus("error");
        setError(errorMsg);
      }
    };

    fetchInvoice();
  }, [id, api]);

  const handleUpdateSuccess = (updatedInvoice: Invoice): void => {
    setInvoice(updatedInvoice);
  };

  const handleDeleteSuccess = (): void => {
    navigate("/", { replace: true });
  };

  if (status === "loading") {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "400px" }}
      >
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (status === "error") {
    return (
      <>
        <h1 className="mb-4">Invoice Details</h1>
        <Alert variant="danger">
          <Alert.Heading>Error Loading Invoice</Alert.Heading>
          <p>{error}</p>
        </Alert>
      </>
    );
  }

  if (!invoice) {
    return null;
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Invoice Details #{invoice.id}</h1>
        <DeleteInvoiceButton invoiceID={invoice.id} onDeleteSuccess={handleDeleteSuccess} />
      </div>
      <InvoiceDetailsForm invoice={invoice} onUpdateSuccess={handleUpdateSuccess} />
    </>
  );
}

type UpdateStatus = "updating" | "success" | "error";

interface InvoiceDetailsFormProps {
  invoice: Invoice;
  onUpdateSuccess: (invoice: Invoice) => void;
}

function InvoiceDetailsForm({
  invoice: initialInvoice,
  onUpdateSuccess,
}: InvoiceDetailsFormProps): JSX.Element {
  const api = useApi();

  const [customer, setCustomer] = useState<Customer | null>(initialInvoice.customer || null);

  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [error, setError] = useState<string>("");

  const {
    invoice,
    invoiceLines,
    updateInvoice,
    addInvoiceLine,
    updateInvoiceLine,
    removeInvoiceLine,
    resetForm,
    canAddNewLine,
  } = useInvoiceFormEdit(initialInvoice, customer);

  // Filter out destroyed lines for display
  const invoiceLinesVisible = useMemo(
    () =>
      Array.from(invoiceLines.entries())
        .filter(([, line]) => !line._destroy)
        .map(([key, line]) => ({ key, line })),
    [invoiceLines]
  );

  const totals = useMemo(
    () => calculateTotalPriceAndTax(invoiceLinesVisible),
    [invoiceLinesVisible]
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    event.stopPropagation();

    try {
      setStatus("updating");
      setError("");

      const res = await api.putInvoice({ id: invoice.id }, { invoice });

      if (res?.status === 200) {
        setStatus("success");
        onUpdateSuccess(res.data);
      } else {
        throw new Error("Failed to update invoice. Please try again.");
      }
    } catch (err) {
      const errorMsg = extractErrorMessage(err);

      setStatus("error");
      setError(errorMsg);
    }
  };

  const handleCancel = (): void => {
    resetForm();
    setCustomer(initialInvoice.customer || null);
    setStatus(null);
    setError("");
  };

  return (
    <>
      <Form className="mb-4" onSubmit={handleSubmit}>
        <InvoiceBaseForm
          customer={customer}
          date={invoice.date}
          deadline={invoice.deadline}
          isFinalized={invoice.finalized}
          isPaid={invoice.paid}
          isEditable={!initialInvoice.finalized}
          isDisabled={status === "updating"}
          onCustomerChange={(customer) => {
            setCustomer(customer);
            updateInvoice("customer_id", customer?.id || 0);
          }}
          onDateChange={(value) => updateInvoice("date", value)}
          onDeadlineChange={(value) => updateInvoice("deadline", value)}
          onFinalizedChange={(checked) => updateInvoice("finalized", checked)}
          onPaidChange={(checked) => updateInvoice("paid", checked)}
        />
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3>Invoice Lines</h3>
            <Button
              variant="success"
              disabled={!canAddNewLine() || status === "updating" || invoice?.finalized}
              onClick={addInvoiceLine}
            >
              + Add Product Line
            </Button>
          </div>
          {!invoiceLinesVisible?.length && (
            <Card className="text-center">
              <Card.Body className="py-5">
                <p className="mb-0 text-muted">
                  No product lines added yet. Click "Add Product Line" to start.
                </p>
              </Card.Body>
            </Card>
          )}
          {invoiceLinesVisible?.map(({ key, line }, index) => (
            <InvoiceLineForm
              key={key}
              itemKey={key}
              invoiceLine={line}
              invoiceLineNumber={index + 1}
              defaultProduct={line?.product}
              isDisabled={status === "updating"}
              isFinalized={invoice?.finalized}
              onFieldUpdate={updateInvoiceLine}
              onInvoiceLineRemove={removeInvoiceLine}
            />
          ))}
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex gap-4">
            <strong>Total Price: ${totals.totalPrice}</strong>
            <strong>Total Tax: ${totals.totalTax}</strong>
          </div>
          <div className="d-flex gap-3">
            <Button variant="secondary" disabled={status === "updating"} onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={status === "updating"}
              style={{ minWidth: "150px" }}
            >
              {status === "updating" ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Updating...
                </>
              ) : (
                "Update Invoice"
              )}
            </Button>
          </div>
        </div>
      </Form>
      {status === "success" && (
        <Alert variant="success" dismissible onClose={() => setStatus(null)}>
          <Alert.Heading>Success!</Alert.Heading>
          <p>Invoice updated successfully!</p>
        </Alert>
      )}
      {status === "error" && (
        <Alert variant="danger" dismissible onClose={() => setStatus(null)}>
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}
    </>
  );
}
