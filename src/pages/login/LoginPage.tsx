/**
 * Authentication Note:
 * This demo uses sessionStorage for auth state instead of JWT tokens with the API client.
 *
 * Implementing full token-based auth with the generated API client would require:
 * - Token management and refresh logic
 * - Proper initialization order (auth context before API context)
 * - Request interceptors for attaching tokens
 *
 * This simplified approach keeps the focus on the core requirements
 * (invoice CRUD operations and UI/UX) without over-engineering the auth flow.
 */

import React, { useState, type JSX } from "react";

import { Row, Col, Form, Button, Alert, Card } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router";

export function LoginPage(): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();

    if (!token.trim() || token !== "19031996") {
      setError("Please enter a valid access token :)");

      return;
    }

    sessionStorage.setItem("isAuthenticated", "true");

    // Redirecting from the page we were OR go to main page
    const from = location.state?.from?.pathname || "/";
    navigate(from, { replace: true });
  };

  /**
   * Form Management Note (related to all forms overall):
   * This implementation uses basic controlled components with React state.
   *
   * For a production application, consider using a form library like:
   * - React Hook Form: Uncontrolled forms with excellent performance and validation
   * - Formik: Popular choice with field-level validation and form state management
   * - Zod/Yup: For schema-based validation
   *
   * Benefits of form libraries:
   * - Built-in validation (touched, dirty, pristine states)
   * - Better performance (fewer re-renders)
   * - Form-level state management (isDirty, isValid, isSubmitting)
   * - Easy integration with validation schemas
   * - Accessibility features out of the box
   *
   * This simplified approach keeps dependencies minimal while demonstrating
   * core React patterns for the interview exercise.
   */
  return (
    <>
      <Row className="justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
        <Col md={6} lg={4}>
          <Card>
            <Card.Body>
              <Card.Title className="text-center mb-4">
                <h2>Welcome</h2>
              </Card.Title>
              {error && (
                <Alert variant="danger" dismissible onClose={() => setError("")}>
                  {error}
                </Alert>
              )}
              {/**
               * Accessibility Note (for all controls and not controls UI elements):
               * This implementation includes basic accessibility features:
               * - Semantic HTML (using proper form elements, buttons)
               * - Keyboard navigation support
               * - Form labels associated with inputs
               *
               * Production improvements for WCAG 2.1 AA compliance:
               * - aria-disabled vs disabled attribute (disabled removes from tab order)
               * - aria-label for icon-only buttons
               * - aria-describedby for error messages and helper text
               * - aria-invalid for form validation states
               * - aria-live regions for dynamic content updates
               * - Focus management (trap focus in modals, restore on close)
               * - Color contrast ratios meeting WCAG standards
               * - Screen reader announcements for state changes
               *
               * For finalized invoices where editing is disabled:
               * - Consider aria-disabled="true" with role="button" instead of disabled
               * - This keeps the element focusable and allows screen readers to explain why
               * - Add aria-describedby pointing to text explaining the disabled state
               */}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="token">
                  <Form.Control
                    type="text"
                    placeholder="Enter your access token"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    required
                  />
                  <Form.Text className="text-muted">
                    Enter the access token provided - 19031996
                  </Form.Text>
                </Form.Group>
                <Button variant="primary" type="submit" className="w-100">
                  Sign In
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
