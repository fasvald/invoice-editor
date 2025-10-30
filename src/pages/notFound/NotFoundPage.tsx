import type { JSX } from "react";

import { Container, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

export function NotFoundPage(): JSX.Element {
  return (
    <Container className="text-center py-5" style={{ minHeight: "60vh" }}>
      <h1 className="display-1 fw-bold">404</h1>
      <h2 className="mb-4">Page Not Found</h2>
      <p className="lead mb-4">
        Sorry, the page you're looking for doesn't exist or has been moved.
      </p>
      <div className="d-flex gap-3 justify-content-center">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Button variant="primary">Go to Invoices</Button>
        </Link>
        <Link to="/login" style={{ textDecoration: "none" }}>
          <Button variant="outline-secondary">Back to Login</Button>
        </Link>
      </div>
    </Container>
  );
}
