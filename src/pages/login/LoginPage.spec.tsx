import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";

import { LoginPage } from "./LoginPage.tsx";

describe("LoginPage", () => {
  it("should render login page", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText("Welcome")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your access token")).toBeInTheDocument();
    expect(screen.getByText("Sign In")).toBeInTheDocument();
    expect(screen.getByText(/Enter the access token provided/i)).toBeInTheDocument();
  });
});
