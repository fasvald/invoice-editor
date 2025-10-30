import type { JSX } from "react";

import { Col, Form, Row } from "react-bootstrap";

interface RangeInputProps {
  label: string;
  type: "date" | "number";
  fromValue: string;
  toValue: string;
  fromLabel?: string;
  toLabel?: string;
  placeholder?: string;
  step?: string | number;
  min?: string | number;
  className?: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

/**
 * Range input for date or number filtering
 * Combines two inputs (from/to) in a responsive row layout
 */
export function RangeInput({
  label,
  type,
  fromValue,
  toValue,
  fromLabel = "From",
  toLabel = "To",
  placeholder = "0.00",
  step = "0.01",
  min,
  className,
  onFromChange,
  onToChange,
}: RangeInputProps): JSX.Element {
  return (
    <Row className={className}>
      <Col md={6}>
        <Form.Group className="mb-3">
          <Form.Label>
            {label} {fromLabel}
          </Form.Label>
          <Form.Control
            type={type}
            value={fromValue}
            placeholder={type === "number" ? placeholder : undefined}
            step={type === "number" ? step : undefined}
            min={min}
            onChange={(e) => onFromChange(e.target.value)}
          />
        </Form.Group>
      </Col>
      <Col md={6}>
        <Form.Group className="mb-3">
          <Form.Label>
            {label} {toLabel}
          </Form.Label>
          <Form.Control
            type={type}
            value={toValue}
            placeholder={type === "number" ? placeholder : undefined}
            step={type === "number" ? step : undefined}
            min={min}
            onChange={(e) => onToChange(e.target.value)}
          />
        </Form.Group>
      </Col>
    </Row>
  );
}
