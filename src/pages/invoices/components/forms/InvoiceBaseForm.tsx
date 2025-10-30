import type { JSX } from "react";

import { Alert, Card, Col, Row } from "react-bootstrap";

import type { Customer } from "@/api";
import { CustomerAutocomplete } from "@/components/index.ts";

import { AutocompleteField, DateField, CheckboxField } from "./controls/index.ts";

export interface InvoiceBaseFormProps {
  customer: Customer | null;
  date: string | null | undefined;
  deadline: string | null | undefined;
  isFinalized: boolean | undefined;
  isPaid: boolean | undefined;
  isEditable?: boolean;
  isDisabled?: boolean;
  onCustomerChange: (customer: Customer | null) => void;
  onDateChange: (value: string | null | undefined) => void;
  onDeadlineChange: (value: string | null | undefined) => void;
  onFinalizedChange: (checked: boolean) => void;
  onPaidChange: (checked: boolean) => void;
}

/**
 * Form component for the base invoice section (e.g., customer, date, and general info).
 *
 * After several iterations, it became clear that both invoice creation and editing
 * share the same visual structure and form logic.
 *
 * Therefore, this component is designed to be reused for both cases as-is.
 */
export function InvoiceBaseForm({
  customer,
  date,
  deadline,
  isFinalized,
  isPaid,
  isEditable = true,
  isDisabled = false,
  onCustomerChange,
  onDateChange,
  onDeadlineChange,
  onFinalizedChange,
  onPaidChange,
}: InvoiceBaseFormProps): JSX.Element {
  return (
    <Card className="mb-4">
      <Card.Header>
        <strong>Invoice Information</strong>
      </Card.Header>
      {isFinalized && !isEditable && (
        <Alert variant="warning" className="mb-3">
          <small>
            <strong>This invoice is finalized and cannot be modified.</strong>
          </small>
        </Alert>
      )}
      <Card.Body>
        <Row>
          <Col md={6}>
            <AutocompleteField
              label="Customer"
              value={customer}
              component={CustomerAutocomplete}
              required
              disabled={isDisabled || isFinalized}
              onChange={onCustomerChange}
            />
          </Col>
          <Col md={6}>
            <DateField label="Date" value={date} disabled={isDisabled} onChange={onDateChange} />
          </Col>
        </Row>
        <Row>
          <Col md={6}>
            <DateField
              label="Deadline"
              value={deadline}
              disabled={isDisabled || isFinalized}
              onChange={onDeadlineChange}
            />
          </Col>
        </Row>
        <Row>
          <Col md={12}>
            <CheckboxField
              label="Finalized"
              checked={isFinalized || false}
              disabled={isDisabled || (isFinalized && !isEditable)}
              inline
              onChange={onFinalizedChange}
            />
            <CheckboxField
              label="Paid"
              checked={isPaid || false}
              disabled={isDisabled || isFinalized}
              inline
              onChange={onPaidChange}
            />
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}
