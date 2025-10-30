import { type JSX, useState, useId } from "react";

import { Button, Card, Col, Row } from "react-bootstrap";

import type {
  Unit,
  VatRate,
  InvoiceLineCreatePayload,
  InvoiceLineUpdatePayload,
  Product,
} from "@/api/index.ts";
import { ProductAutocomplete } from "@/components/index.ts";
import { calculateTax } from "@/utils/finance.ts";

import { AutocompleteField, IntegerField, NumberField, SelectField } from "./controls/index.ts";

const unitOptions: Unit[] = ["hour", "day", "piece"];
const vatRateOptions: VatRate[] = ["0", "10", "5.5", "20"];

const isValidVatRate = (value?: string): value is VatRate =>
  vatRateOptions.includes(value as VatRate);

// Covers both create and edit scenarios (to omit issues with type support due to reusability for create and edit forms)
type InvoiceLineData = InvoiceLineCreatePayload | InvoiceLineUpdatePayload;
type InvoiceLineField = keyof InvoiceLineCreatePayload;

export interface InvoiceLineFormProps {
  itemKey: string;
  invoiceLine: InvoiceLineData;
  invoiceLineNumber: number;
  defaultProduct?: Product;
  isDisabled?: boolean;
  isFinalized?: boolean;
  onFieldUpdate: <K extends InvoiceLineField>(
    itemKey: string,
    fieldName: K,
    fieldValue: InvoiceLineCreatePayload[K]
  ) => void;
  onInvoiceLineRemove: (itemKey: string) => void;
}

/**
 * Form component for the invoice lines section (i.e., products within an invoice such as product ID, price, VAT rate, etc.).
 *
 * After several iterations, it became clear that both invoice creation and editing
 * share the same visual layout and underlying form logic.
 *
 * As a result, this component is intended to be reused for both scenarios without modification.
 */
export function InvoiceLineForm({
  itemKey,
  invoiceLine,
  invoiceLineNumber,
  defaultProduct,
  isDisabled = false,
  isFinalized = false,
  onFieldUpdate,
  onInvoiceLineRemove,
}: InvoiceLineFormProps): JSX.Element {
  const [product, setProduct] = useState<Product | null>(defaultProduct || null);

  const productId = useId();
  const quantityId = useId();
  const unitId = useId();
  const vatId = useId();
  const priceId = useId();
  const taxId = useId();

  const updateField = <K extends InvoiceLineField>(
    fieldName: K,
    fieldValue: InvoiceLineCreatePayload[K]
  ): void => {
    onFieldUpdate(itemKey, fieldName, fieldValue);
  };

  const updateTax = (price: number | undefined, vatRate: VatRate): void => {
    if (price === undefined || isNaN(price)) {
      updateField("tax", undefined);

      return;
    }

    const vatRateNum = parseFloat(vatRate) || 0;
    const calculatedTax = calculateTax(price, vatRateNum);

    updateField("tax", calculatedTax.toFixed(2));
  };

  // Check if this is an existing line (has id) vs new line
  const isExistingLine = "id" in invoiceLine && invoiceLine.id !== undefined;

  return (
    <Card className="mb-3">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <strong>
          Product Line #{invoiceLineNumber}
          {isExistingLine && <>&nbsp;(ID: {invoiceLine.id})</>}
        </strong>
        <Button
          variant="danger"
          size="sm"
          disabled={isDisabled || isFinalized}
          onClick={() => {
            setProduct(null);
            onInvoiceLineRemove(itemKey);
          }}
        >
          Remove
        </Button>
      </Card.Header>
      <Card.Body>
        <Row>
          <Col md={6}>
            <AutocompleteField
              label="Product"
              inputId={productId}
              value={product}
              component={ProductAutocomplete}
              required
              disabled={isDisabled || isFinalized}
              onChange={(product) => {
                setProduct(product);
                updateField("product_id", product?.id ?? 0);
                updateField("label", product?.label ?? "");
              }}
            />
          </Col>
          <Col md={6}>
            <IntegerField
              label="Quantity"
              id={quantityId}
              value={invoiceLine.quantity}
              required
              disabled={isDisabled || isFinalized}
              min={1}
              placeholder="Enter quantity"
              onChange={(quantity) => updateField("quantity", quantity)}
            />
          </Col>
        </Row>
        <Row>
          <Col md={6}>
            <SelectField
              label="Unit"
              id={unitId}
              value={invoiceLine.unit}
              options={unitOptions.map((unit) => ({
                value: unit,
                label: unit.charAt(0).toUpperCase() + unit.slice(1),
              }))}
              placeholder="Select unit..."
              disabled={isDisabled || isFinalized}
              onChange={(unit) => updateField("unit", unit)}
            />
          </Col>
          <Col md={6}>
            <SelectField
              label="VAT Rate"
              id={vatId}
              value={invoiceLine.vat_rate}
              options={vatRateOptions.map((rate) => ({
                value: rate,
                label: `${rate}%`,
              }))}
              placeholder="Select vat rate..."
              disabled={isDisabled || isFinalized}
              onChange={(vatRate) => {
                updateField("vat_rate", vatRate);

                // If vatRate is valid, calculate tax
                if (vatRate && isValidVatRate(vatRate)) {
                  updateTax(invoiceLine.price as number, vatRate);
                } else {
                  // If invalid/empty (placeholder selected), reset tax to 0 or undefined
                  updateField("tax", undefined);
                }
              }}
            />
          </Col>
        </Row>
        <Row>
          <Col md={6}>
            <NumberField
              label="Price"
              id={priceId}
              value={invoiceLine.price}
              disabled={isDisabled}
              min={0}
              step={0.01}
              placeholder="Enter price"
              onChange={(price) => {
                updateField("price", price);

                if (isValidVatRate(invoiceLine.vat_rate)) {
                  updateTax(price, invoiceLine.vat_rate);
                }
              }}
            />
          </Col>
          <Col md={6}>
            <NumberField
              label="Tax"
              id={taxId}
              value={invoiceLine.tax}
              disabled={isDisabled || isFinalized}
              readOnly
              min={0}
              step={0.01}
              placeholder="Tax auto-calculated"
              onChange={() => {}}
            />
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}
