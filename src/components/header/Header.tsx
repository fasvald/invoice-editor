import type { JSX } from "react";

import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";

export function Header(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string): boolean => location.pathname === path;

  const handleSignOut = (): void => {
    sessionStorage.removeItem("isAuthenticated");
    navigate("/login", { replace: true });
  };

  return (
    <Navbar
      expand="lg"
      bg="white"
      style={{
        borderBottom: "1px solid #e2e8f0",
        padding: "1rem 0",
      }}
    >
      <Container fluid="md">
        <Navbar.Brand
          as={Link}
          to="/"
          style={{
            color: "#000",
            fontSize: "1.1rem",
            fontWeight: "700",
            letterSpacing: "0.5px",
          }}
        >
          INVOICE EDITOR
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-nav" style={{ border: "none" }} />
        <Navbar.Collapse id="navbar-nav">
          <Nav className="ms-auto align-items-lg-center">
            <Nav.Link
              as={Link}
              to="/"
              style={{
                color: isActive("/") ? "#000" : "#718096",
                fontWeight: "500",
                fontSize: "0.95rem",
                marginRight: "2rem",
                padding: "0.5rem 0",
                transition: "color 0.2s ease",
              }}
            >
              Invoices
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/invoice/new"
              style={{
                color: isActive("/invoice/new") ? "#000" : "#718096",
                fontWeight: "500",
                fontSize: "0.95rem",
                marginRight: "2rem",
                padding: "0.5rem 0",
                transition: "color 0.2s ease",
              }}
            >
              New Invoice
            </Nav.Link>
            <Button
              data-testid="sign-out-button"
              variant="dark"
              size="sm"
              style={{
                backgroundColor: "#000",
                border: "none",
                padding: "0.6rem 1.5rem",
                fontWeight: "500",
                fontSize: "0.9rem",
                borderRadius: "4px",
                boxShadow: "none",
              }}
              onClick={handleSignOut}
            >
              Sign Out
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
