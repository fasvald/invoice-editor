import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

import { FormField } from "./FormField.tsx";

interface SelectOption<T = string | number> {
  value: T;
  label: string;
}

interface SelectFieldProps<T extends string | number = string> {
  label: string;
  id?: string;
  value: T | undefined;
  options: SelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  onChange: (value: T | undefined) => void;
}

/**
 * Select dropdown field with type-safe options
 * Used for unit types, VAT rates, status filters, etc.
 */
export function SelectField<T extends string | number = string>({
  label,
  id,
  value,
  options,
  placeholder = "Select...",
  disabled,
  required,
  className = "mb-3",
  onChange,
}: SelectFieldProps<T>): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const selectedValue = e.target.value;

    if (selectedValue === "") {
      onChange(undefined);
      return;
    }

    // Find the matching option to get the correctly typed value
    const matchedOption = options.find((opt) => String(opt.value) === selectedValue);

    if (matchedOption) {
      onChange(matchedOption.value);
    }
  };

  return (
    <FormField label={label} htmlFor={fieldId} required={required} className={className}>
      <Form.Select
        id={fieldId}
        value={value !== undefined ? String(value) : ""}
        disabled={disabled}
        required={required}
        onChange={handleChange}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </Form.Select>
    </FormField>
  );
}
