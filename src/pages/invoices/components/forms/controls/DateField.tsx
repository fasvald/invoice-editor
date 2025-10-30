import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

import { FormField } from "./FormField.tsx";

interface DateFieldProps {
  label: string;
  id?: string;
  value: string | null | undefined;
  disabled?: boolean;
  required?: boolean;
  min?: string;
  max?: string;
  className?: string;
  onChange: (value: string) => void;
}

export function DateField({
  label,
  id,
  value,
  disabled,
  required,
  min,
  max,
  className = "mb-3",
  onChange,
}: DateFieldProps): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    onChange(e.target.value);
  };

  return (
    <FormField label={label} htmlFor={fieldId} required={required} className={className}>
      <Form.Control
        type="date"
        id={fieldId}
        value={value ?? ""}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
        onChange={handleChange}
      />
    </FormField>
  );
}
