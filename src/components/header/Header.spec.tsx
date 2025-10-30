import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, type Mock } from "vitest";

import { Header } from "./Header.tsx";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: (): Mock => mockNavigate,
  };
});

describe("Header", () => {
  it("should render the header with navigation", () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    expect(screen.getByText("INVOICE EDITOR")).toBeInTheDocument();
    expect(screen.getByText("Invoices")).toBeInTheDocument();
    expect(screen.getByText("New Invoice")).toBeInTheDocument();
    expect(screen.getByText("Sign Out")).toBeInTheDocument();
  });

  it("should highlight active route for home page", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Header />
      </MemoryRouter>
    );

    const invoicesLink = screen.getByText("Invoices");
    expect(invoicesLink).toHaveStyle({ color: "rgb(0, 0, 0)" }); // Use rgb format
  });

  it("should highlight active route for new invoice page", () => {
    render(
      <MemoryRouter initialEntries={["/invoice/new"]}>
        <Header />
      </MemoryRouter>
    );

    const newInvoiceLink = screen.getByText("New Invoice");
    expect(newInvoiceLink).toHaveStyle({ color: "rgb(0, 0, 0)" }); // Use rgb format
  });

  it("should clear session storage and navigate to login on sign out", async () => {
    const user = userEvent.setup();

    // Set up authenticated session
    sessionStorage.setItem("isAuthenticated", "true");

    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    const signOutButton = screen.getByTestId("sign-out-button");
    await user.click(signOutButton);

    expect(sessionStorage.getItem("isAuthenticated")).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith("/login", { replace: true });
  });
});
