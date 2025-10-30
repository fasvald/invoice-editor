import { useState, useCallback, type JSX } from "react";

import { Button, Modal, Spinner, Alert } from "react-bootstrap";

import { useInvoiceDelete } from "./hooks/useInvoiceDelete.ts";

interface DeleteInvoiceButtonProps {
  invoiceID: number;
  onDeleteSuccess?: () => void;
}

export function DeleteInvoiceButton({
  invoiceID,
  onDeleteSuccess,
}: DeleteInvoiceButtonProps): JSX.Element {
  const [showModal, setShowModal] = useState(false);

  const { deleteInvoice, status, error, reset } = useInvoiceDelete();

  const handleOpenModal = useCallback(() => {
    reset();
    setShowModal(true);
  }, [reset]);

  const handleConfirmDelete = useCallback(async () => {
    await deleteInvoice(invoiceID);
  }, [invoiceID, deleteInvoice]);

  const handleCloseModal = useCallback(() => {
    // Only allow closing if not currently deleting
    if (status === "loading") {
      return;
    }

    setShowModal(false);

    // Trigger redirect only on successful deletion
    if (status === "success") {
      onDeleteSuccess?.();
    }
  }, [status, onDeleteSuccess]);

  return (
    <>
      <Button
        variant="danger"
        onClick={handleOpenModal}
        disabled={status === "loading"}
        data-testid="delete-invoice-button"
      >
        Delete Invoice
      </Button>
      <Modal
        show={showModal}
        onHide={status !== "loading" ? handleCloseModal : undefined}
        centered
        backdrop={status !== "loading" ? true : "static"}
        keyboard={status !== "loading"}
        data-testid="delete-invoice-modal"
      >
        <Modal.Header closeButton={status !== "loading"}>
          <Modal.Title>
            {status === "success" ? "Success" : status === "error" ? "Error" : "Confirm Delete"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {status === "loading" && (
            <div className="text-center py-3" data-testid="loading-state">
              <Spinner animation="border" role="status" className="mb-3">
                <span className="visually-hidden">Deleting...</span>
              </Spinner>
              <p className="mb-0">Deleting invoice #{invoiceID}...</p>
              <p className="text-muted small mt-2">Please wait, do not close this window.</p>
            </div>
          )}
          {status === "success" && (
            <Alert variant="success" className="mb-0" data-testid="success-alert">
              <Alert.Heading>Invoice Deleted Successfully!</Alert.Heading>
              <p className="mb-0">
                Invoice #{invoiceID} has been deleted. Click "Close" to continue.
              </p>
            </Alert>
          )}
          {status === "error" && (
            <Alert variant="danger" className="mb-0" data-testid="error-alert">
              <Alert.Heading>Failed to Delete Invoice</Alert.Heading>
              <p className="mb-0">{error}</p>
            </Alert>
          )}
          {status === "idle" && (
            <div data-testid="confirmation-message">
              <p>Are you sure you want to delete invoice #{invoiceID}?</p>
              <div className="text-danger mt-3">
                <strong>This action cannot be undone.</strong>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          {status === "idle" && (
            <>
              <Button variant="secondary" onClick={handleCloseModal} data-testid="cancel-button">
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleConfirmDelete}
                data-testid="confirm-delete-button"
              >
                Delete
              </Button>
            </>
          )}
          {status === "loading" && (
            <Button variant="secondary" disabled data-testid="deleting-button">
              Deleting...
            </Button>
          )}
          {(status === "success" || status === "error") && (
            <Button variant="primary" onClick={handleCloseModal} data-testid="close-button">
              Close
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
}
