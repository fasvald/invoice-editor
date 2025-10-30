import { useId, type JSX } from "react";

import { Form } from "react-bootstrap";

interface CheckboxFieldProps {
  label: string;
  id?: string;
  checked: boolean;
  disabled?: boolean;
  inline?: boolean;
  className?: string;
  onChange: (checked: boolean) => void;
}

export function CheckboxField({
  label,
  id,
  checked,
  disabled,
  inline,
  className = "mb-3",
  onChange,
}: CheckboxFieldProps): JSX.Element {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <Form.Group className={className}>
      <Form.Check
        type="checkbox"
        id={fieldId}
        label={label}
        checked={checked}
        disabled={disabled}
        inline={inline}
        onChange={(e) => onChange(e.target.checked)}
      />
    </Form.Group>
  );
}
