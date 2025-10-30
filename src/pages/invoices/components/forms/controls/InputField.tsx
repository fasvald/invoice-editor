import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

import { FormField } from "./FormField.tsx";

interface InputFieldProps {
  label: string;
  id?: string;
  type?: "text" | "email" | "password" | "url";
  value: string | undefined;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

export function InputField({
  label,
  id,
  type = "text",
  value,
  placeholder,
  disabled,
  required,
  readOnly,
  className = "mb-3",
  onChange,
}: InputFieldProps): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <FormField label={label} htmlFor={fieldId} required={required} className={className}>
      <Form.Control
        type={type}
        id={fieldId}
        value={value ?? ""}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
      />
    </FormField>
  );
}
