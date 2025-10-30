import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

import { FormField } from "./FormField.tsx";

interface IntegerFieldProps {
  label: string;
  id?: string;
  value: number | undefined;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  min?: number;
  max?: number;
  className?: string;
  onChange: (value: number) => void;
}

/**
 * Integer-only input field for quantities, counts, etc.
 * Always enforces minimum value (default: 1)
 */
export function IntegerField({
  label,
  id,
  value,
  placeholder,
  disabled,
  required,
  min = 1,
  max,
  className = "mb-3",
  onChange,
}: IntegerFieldProps): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const numValue = parseInt(e.target.value, 10) || min;
    onChange(numValue);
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
        step="1"
        onChange={handleChange}
      />
    </FormField>
  );
}
