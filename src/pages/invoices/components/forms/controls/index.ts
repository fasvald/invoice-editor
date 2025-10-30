/**
 * Collection of reusable form control wrappers.
 *
 * These components provide consistent structure and behavior for various input types
 * (e.g., text, number, date, select, checkbox) while promoting reusability and maintaining
 * a DRY (Don’t Repeat Yourself) approach across the application.
 *
 * Although the original implementation relied on Bootstrap, this layer introduces a
 * simple component-based abstraction — not for fancy UX, but for cleaner structure
 * and easier maintenance.
 *
 * Note: Ideally, each of these components should have dedicated tests to verify their
 * behavior and edge cases. However, this improvement is planned for the future to avoid
 * spending additional time at this stage of development.
 */

export { AutocompleteField } from "./AutocompleteField.tsx";
export { BooleanSelectField } from "./BooleanSelectField.tsx";
export { CheckboxField } from "./CheckboxField.tsx";
export { DateField } from "./DateField.tsx";
export { FormField } from "./FormField.tsx";
export { InputField } from "./InputField.tsx";
export { IntegerField } from "./IntegerField.tsx";
export { NumberField } from "./NumberField.tsx";
export { SelectField } from "./SelectField.tsx";
export { RangeInput } from "./RangeInput.tsx";
