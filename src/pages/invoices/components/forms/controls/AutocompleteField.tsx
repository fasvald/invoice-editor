import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

interface AutocompleteFieldProps<T> {
  label: string;
  inputId?: string;
  value: T | null;
  component: React.ComponentType<{
    inputId?: string;
    value: T | null;
    onChange: (value: T | null) => void;
    required?: boolean;
    disabled?: boolean;
  }>;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  onChange: (value: T | null) => void;
}

/**
 * Wrapper for autocomplete components (Customer, Product, etc.)
 */
export function AutocompleteField<T>({
  label,
  inputId,
  value,
  component: Component,
  disabled,
  required,
  className = "mb-3",
  onChange,
}: AutocompleteFieldProps<T>): JSX.Element {
  const autoId = useId();
  const fieldId = inputId ?? autoId;

  return (
    <div className={className}>
      <Form.Label htmlFor={fieldId}>
        {label} {required && <span className="text-danger"> *</span>}
      </Form.Label>
      <Component
        inputId={fieldId}
        value={value}
        required={required}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
