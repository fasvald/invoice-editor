/**
 * Developer note:
 *
 * During development, I may have overcomplicated (subjectively) the workflow
 * for handling the Invoice Create and Invoice Edit forms.
 *
 * The easiest part was building and reusing the layout and components.
 * The real challenge came from managing dynamic form state, especially
 * for editable invoice lines (products).
 *
 * Form handling:
 * While using FormData and minimal handlers would be faster,
 * a controlled form approach was chosen to support validation and dynamic updates.
 * In some cases, browser validation was used to avoid extra complexity.
 *
 * Key challenges:
 * - Dynamic form elements: Adding or removing invoice lines caused issues
 *   with React key props and array order, triggering unwanted re-renders
 *   and unstable form state.
 * - Missing IDs for new entries: Existing items have IDs, but new ones don’t
 *   until the backend returns them. A Map was used to track state more reliably,
 *   though it increased complexity (immutable updates, reducer-like behavior).
 * - State restoration: The Edit form required storing the original state
 *   to allow resetting the form to its initial values.
 *
 * Design considerations:
 * - Using a library like TanStack Table with editable fields could simplify
 *   the logic and reduce boilerplate.
 * - Generating temporary keys (e.g., with nanoid) is not reliable; a persistent
 *   mapping or caching mechanism may be needed.
 *
 * Summary:
 * Dynamic forms are inherently complex and require a strong understanding
 * of React’s rendering flow, key stability, and state immutability
 * to maintain predictable behavior and performance.
 *
 * Upd. It was simplified and rewritten via https://immerjs.github.io/immer/
 * for a better code readability and preserving clean data flow and immutability
 */

export { InvoiceListPage } from "./InvoiceListPage.tsx";
export { InvoiceDetailsPage } from "./InvoiceDetailsPage.tsx";
export { InvoiceCreatePage } from "./InvoiceCreatePage.tsx";
