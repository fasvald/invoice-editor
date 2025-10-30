import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

import { FormField } from "./FormField.tsx";

interface NumberFieldProps {
  label: string;
  id?: string;
  value: number | string | undefined;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  readOnly?: boolean;
  className?: string;
  allowEmpty?: boolean;
  onChange: (value: number | undefined) => void;
}

/**
 * Number input field with proper parsing and NaN handling
 * Used for prices, totals, tax amounts, etc.
 */
export function NumberField({
  label,
  id,
  value,
  placeholder,
  disabled,
  required,
  min = 0,
  max,
  step = 0.01,
  readOnly,
  className = "mb-3",
  allowEmpty = true,
  onChange,
}: NumberFieldProps): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const strValue = e.target.value;

    // Allow clearing the field
    if (strValue === "" && allowEmpty) {
      onChange(undefined);
      return;
    }

    const numValue = parseFloat(strValue);
    if (!isNaN(numValue)) {
      onChange(numValue);
    }
  };

  return (
    <FormField label={label} htmlFor={fieldId} required={required} className={className}>
      <Form.Control
        type="number"
        id={fieldId}
        value={value ?? ""}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
        step={step}
        readOnly={readOnly}
        onChange={handleChange}
      />
    </FormField>
  );
}
