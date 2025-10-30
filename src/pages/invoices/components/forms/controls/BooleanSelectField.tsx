import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

import { FormField } from "./FormField.tsx";

interface BooleanSelectFieldProps {
  label: string;
  id?: string;
  value: string; // '', 'yes', or 'no'
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

export function BooleanSelectField({
  label,
  id,
  value,
  disabled,
  className = "mb-3",
  onChange,
}: BooleanSelectFieldProps): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <FormField label={label} htmlFor={fieldId} className={className}>
      <Form.Select
        id={fieldId}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">All</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </Form.Select>
    </FormField>
  );
}
