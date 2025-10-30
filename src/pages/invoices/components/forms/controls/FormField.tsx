import type { JSX } from "react";

import { Form } from "react-bootstrap";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Base wrapper for form fields with consistent label and group styling
 */
export function FormField({
  label,
  htmlFor,
  required,
  className = "mb-3",
  children,
}: FormFieldProps): JSX.Element {
  return (
    <Form.Group className={className}>
      <Form.Label htmlFor={htmlFor}>
        {label} {required && <span className="text-danger"> *</span>}
      </Form.Label>
      {children}
    </Form.Group>
  );
}
